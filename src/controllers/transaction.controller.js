import { Transaction } from "../models/transaction.models.js";
import { Account } from "../models/account.models.js";
import { Ledger } from "../models/ledger.models.js";
import { sendTransactionEmail } from "../services/email.service.js";
import mongoose from "mongoose";
async function createTransaction(req, res) {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body
    /**
     * 1.valiadte the reqest (exits or not )
     */
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "Provide all the details"
        })
    }
    const fromUserAccount = await Account.findOne({ _id: fromAccount });
    const toUserAccount = await Account.findOneAndUpdate({ _id: toAccount });

    if (!fromUserAccount || !toUserAccount) {
        return res.status(404).json({
            message: "Account does not exist"
        })
    }
    /** 
     * 2.Validate idempotency key 
     */
    const isTransactionaAlreadyExists = await Transaction.findOne({ idempotencyKey })
    if (isTransactionaAlreadyExists) {
        if (isTransactionaAlreadyExists.status === "COMPLETED") {
            return res.status(404).json({
                message: "Transaction already processed",
                transaction: isTransactionaAlreadyExists
            })
        }
        if (isTransactionaAlreadyExists.status === "PENDING") {
            return res.status(404).json({
                message: "Transaction is in  pending",
                transaction: isTransactionaAlreadyExists
            })
        }
        if (isTransactionaAlreadyExists.status === "FAILED") {
            return res.status(500).json({
                message: "Transaction Failed please retry "
            })
        }
        if (isTransactionaAlreadyExists.status === "REVERSED") {
            return res.status(404).json({
                message: "Transaction was reversed please retry ",
                transaction: isTransactionaAlreadyExists
            })
        }
    }

    /***
     * 3.Check account status 
     */
    if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
        return res.status(404).json({
            message: "Both from account and to account should be active "
        })
    }
    /***
     * 4.Derive sender balance from ledger
     */
    const balance = await fromUserAccount.getBalance()
    if (balance < amount) {
        return res.status(404).json({
            message: `Balance is insufficient.Current balance is ${balance} `,

        })
    }
    let transaction;
    try {/***
     * 5.Create transaction (PENDING)
     */
        const session = await mongoose.startSession()
        session.startTransaction()
         transaction = await Transaction.create({
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        })

        const debitLedgerEntry = await Ledger.create([{
            account: fromAccount,
            amount: amount,
            transaction: transaction._id,
            type: "DEBIT"
        }], { session })

        await (() => {
            return new Promise((resolve) => setTimeout(resolve, 100 * 1000));
        })()

        const creditLedgerEntry = await Ledger.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDIT"
        }], { session })
        transaction.status = "COMPLETED"
        await transaction.save({ session })
        await session.commitTransaction()
        session.endSession()
    }
    catch (error) {
      return res.status(400).json({
        message:"Transaction is pending due to some issue ,retry after some time"
      })
    }
    /*** 10.Send email notification
     */
        await sendTransactionEmail(
            req.user.email,
            req.user.fullname,
            amount,
            toAccount,
            transaction,
        )
        return res.status(201).json({
            "message": "Transaction completed sucessfully",
            transaction: transaction
        })


    }
    async function createIntialFundsTransaction(req, res) {
        const { toAccount, amount, idempotencyKey } = req.body

        if (!toAccount || !amount || !idempotencyKey) {
            return res.status(400).json({
                message: "Provide all the details"
            })
        }
        const toUserAccount = await Account.findOne({ _id: toAccount });
        if (!toUserAccount) {
            return res.status(404).json({
                message: "Account does not exist"
            })
        }
        const fromUserAccount = await Account.findOne({
            user: req.user._id
        })

        if (!fromUserAccount) {
            return res.status(400).json({
                message: "System user account not found"
            })
        }
        const session = await mongoose.startSession()
        session.startTransaction()
        const transaction = await Transaction.create({
            fromAccount: fromUserAccount._id,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        })
        const debitLedgerEntry = await Ledger.create([{
            account: fromUserAccount._id,
            amount: amount,
            transaction: transaction._id,
            type: "DEBIT"
        }], { session })
        const creditLedgerEntry = await Ledger.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDIT"
        }], { session })
        transaction.status = "COMPLETED"
        await transaction.save({ session })
        await session.commitTransaction()
        session.endSession()
        return res.status(201).json({
            "message": "Transaction completed sucessfully",
            transaction: transaction
        })
    }
    export { createTransaction, createIntialFundsTransaction };