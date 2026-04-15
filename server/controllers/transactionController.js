const Transaction = require('../models/Transaction');

exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id }).sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.addTransaction = async (req, res) => {
  try {
    const { amount, type, category, date, description } = req.body;
    
    const newTransaction = new Transaction({
      user: req.user.id,
      amount,
      type,
      category,
      date: date ? new Date(date) : Date.now(),
      description
    });

    const transaction = await newTransaction.save();
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    
    // Make sure user owns transaction
    if (transaction.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await transaction.deleteOne();
    res.json({ message: 'Transaction removed', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};
