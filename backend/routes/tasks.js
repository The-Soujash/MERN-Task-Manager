
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');

// Create task
router.post('/', auth, async (req, res) => {
  try{
    const { title, description, dueDate, priority, tags } = req.body;
    const task = new Task({
      user: req.user.id,
      title,
      description,
      dueDate,
      priority,
      tags
    });
    await task.save();
    res.json(task);
  }catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get tasks with filters (search, completed, sort, tag)
router.get('/', auth, async (req, res) => {
  try{
    const { q, completed, tag, sortBy, limit = 50 } = req.query;
    const filter = { user: req.user.id };
    if(completed === 'true') filter.completed = true;
    if(completed === 'false') filter.completed = false;
    if(tag) filter.tags = tag;
    if(q) filter.$or = [
      { title: new RegExp(q, 'i') },
      { description: new RegExp(q, 'i') }
    ];
    let query = Task.find(filter);
    if(sortBy === 'due') query = query.sort({ dueDate: 1 });
    else if(sortBy === 'priority') query = query.sort({ priority: -1, createdAt: -1 });
    else query = query.sort({ createdAt: -1 });
    const tasks = await query.limit(parseInt(limit));
    res.json(tasks);
  }catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try{
    const task = await Task.findById(req.params.id);
    if(!task) return res.status(404).json({msg:'Task not found'});
    if(task.user.toString() !== req.user.id) return res.status(401).json({msg:'Not authorized'});
    const updates = req.body;
    Object.assign(task, updates);
    await task.save();
    res.json(task);
  }catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try{
    const task = await Task.findById(req.params.id);
    if(!task) return res.status(404).json({msg:'Task not found'});
    if(task.user.toString() !== req.user.id) return res.status(401).json({msg:'Not authorized'});
    
    // Use findByIdAndDelete instead of remove()
    await Task.findByIdAndDelete(req.params.id);
    res.json({msg:'Task removed'});
  }catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Toggle completed
router.post('/:id/toggle', auth, async (req, res) => {
  try{
    const task = await Task.findById(req.params.id);
    if(!task) return res.status(404).json({msg:'Task not found'});
    if(task.user.toString() !== req.user.id) return res.status(401).json({msg:'Not authorized'});
    task.completed = !task.completed;
    await task.save();
    res.json(task);
  }catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Toggle priority (important)
router.post('/:id/priority', auth, async (req, res) => {
  try{
    const task = await Task.findById(req.params.id);
    if(!task) return res.status(404).json({msg:'Task not found'});
    if(task.user.toString() !== req.user.id) return res.status(401).json({msg:'Not authorized'});
    
    // Toggle between 'high' and 'medium' priority
    task.priority = task.priority === 'high' ? 'medium' : 'high';
    await task.save();
    res.json(task);
  }catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
