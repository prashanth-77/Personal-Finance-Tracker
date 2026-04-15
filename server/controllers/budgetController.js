const Budget = require('../models/Budget');

exports.getBudgets = async (req, res) => {
  try {
    const { month } = req.query; // e.g. 2023-10
    
    let query = { user: req.user.id };
    if (month) {
      query.month = month;
    }

    const budgets = await Budget.find(query).sort({ category: 1 });
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.setBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;
    
    // Check if budget exists for this month and category
    let budget = await Budget.findOne({ user: req.user.id, category, month });
    
    if (budget) {
      budget.limit = limit;
      await budget.save();
      return res.json(budget);
    }

    const newBudget = new Budget({
      user: req.user.id,
      category,
      limit,
      month
    });

    budget = await newBudget.save();
    res.json(budget);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Budget for this category and month already exists' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    
    if (budget.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await budget.deleteOne();
    res.json({ message: 'Budget removed', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};
