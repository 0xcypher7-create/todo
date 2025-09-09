import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import './TodoList.css';

function TodoList() {
  const [todos, setTodos] = useState(() => {
    const savedTodos = localStorage.getItem('todos');
    return savedTodos ? JSON.parse(savedTodos) : [
      { id: 1, text: 'Learn React', completed: true, dueDate: null },
      { id: 2, text: 'Build a Todo App', completed: false, dueDate: null },
      { id: 3, text: 'Profit', completed: false, dueDate: null }
    ];
  });
  
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [darkMode, setDarkMode] = useState(() => {
    const savedDarkMode = localStorage.getItem('darkMode');
    return savedDarkMode ? JSON.parse(savedDarkMode) : false;
  });
  const [dueDate, setDueDate] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Handle window resize for confetti
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Save todos to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const addTodo = () => {
    if (inputValue.trim() !== '') {
      const newTodo = {
        id: Date.now(),
        text: inputValue,
        completed: false,
        dueDate: dueDate || null
      };
      setTodos([newTodo, ...todos]); // Add to the beginning for animation
      setInputValue('');
      setDueDate('');
      setShowAddForm(false);
    }
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const toggleComplete = (id) => {
    const updatedTodos = todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    
    setTodos(updatedTodos);
    
    // Show confetti if todo is completed
    const todo = todos.find(t => t.id === id);
    if (todo && !todo.completed) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  };

  const startEditing = (id, text) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, text: editText } : todo
    ));
    setEditingId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  const handleEditKeyPress = (e, id) => {
    if (e.key === 'Enter') {
      saveEdit(id);
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Filter todos based on selected filter
  const filteredTodos = todos.filter(todo => {
    // First apply status filter
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    
    // Then apply search term
    if (searchTerm) {
      return todo.text.toLowerCase().includes(searchTerm.toLowerCase());
    }
    
    return true;
  });

  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed));
  };

  // Drag and drop functions
  const handleDragStart = (e, index) => {
    e.dataTransfer.setData('text/plain', index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'));
    
    if (sourceIndex !== targetIndex) {
      const newTodos = [...todos];
      const [movedItem] = newTodos.splice(sourceIndex, 1);
      newTodos.splice(targetIndex, 0, movedItem);
      setTodos(newTodos);
    }
  };

  const remainingTodos = todos.filter(todo => !todo.completed).length;
  const completedTodos = todos.filter(todo => todo.completed).length;
  const progressPercentage = todos.length > 0 ? (completedTodos / todos.length) * 100 : 0;

  // Skeleton loader component
  const SkeletonLoader = () => (
    <div className="skeleton-loader">
      <div className="skeleton-header">
        <div className="skeleton-title"></div>
        <div className="skeleton-toggle"></div>
      </div>
      <div className="skeleton-input"></div>
      <div className="skeleton-filters">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton-filter"></div>
        ))}
      </div>
      <div className="skeleton-todos">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="skeleton-todo">
            <div className="skeleton-todo-content"></div>
            <div className="skeleton-todo-actions"></div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className={`todo-app ${darkMode ? 'dark' : ''}`}>
        <div className="background-animation">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="morphing-shape"
              animate={{
                x: [0, 100, 0],
                y: [0, -100, 0],
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360]
              }}
              transition={{
                duration: 15 + i * 3,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 2
              }}
              style={{
                left: `${10 + i * 20}%`,
                top: `${10 + (i % 3) * 30}%`,
                width: `${50 + i * 20}px`,
                height: `${50 + i * 20}px`
              }}
            />
          ))}
        </div>
        <SkeletonLoader />
      </div>
    );
  }

  return (
    <div className={`todo-app ${darkMode ? 'dark' : ''}`}>
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={200}
        />
      )}
      
      {/* Animated background elements */}
      <div className="background-animation">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="morphing-shape"
            animate={{
              x: [0, 100, 0],
              y: [0, -100, 0],
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 15 + i * 3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 2
            }}
            style={{
              left: `${10 + i * 20}%`,
              top: `${10 + (i % 3) * 30}%`,
              width: `${50 + i * 20}px`,
              height: `${50 + i * 20}px`
            }}
          />
        ))}
      </div>
      
      <motion.div 
        className="header"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <motion.h1
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          My Todo List
        </motion.h1>
        <motion.button 
          className="dark-mode-toggle"
          onClick={toggleDarkMode}
          whileHover={{ scale: 1.2, rotate: 360 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          {darkMode ? '☀️' : '🌙'}
        </motion.button>
      </motion.div>
      
      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            className="input-container"
            initial={{ opacity: 0, y: 30, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 30, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Add a new todo..."
              autoFocus
            />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            <motion.button 
              onClick={addTodo}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Add
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      
      <motion.div 
        className="search-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <input
          type="text"
          placeholder="Search todos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </motion.div>
      
      <motion.div 
        className="filter-buttons"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <motion.button 
          className={filter === 'all' ? 'active' : ''} 
          onClick={() => setFilter('all')}
          whileHover={{ y: -3 }}
          whileTap={{ y: 0 }}
        >
          All
        </motion.button>
        <motion.button 
          className={filter === 'active' ? 'active' : ''} 
          onClick={() => setFilter('active')}
          whileHover={{ y: -3 }}
          whileTap={{ y: 0 }}
        >
          Active
        </motion.button>
        <motion.button 
          className={filter === 'completed' ? 'active' : ''} 
          onClick={() => setFilter('completed')}
          whileHover={{ y: -3 }}
          whileTap={{ y: 0 }}
        >
          Completed
        </motion.button>
        <motion.button 
          onClick={clearCompleted}
          whileHover={{ y: -3 }}
          whileTap={{ y: 0 }}
        >
          Clear Completed
        </motion.button>
      </motion.div>
      
      <div className="progress-container">
        <div className="progress-bar">
          <motion.div 
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          ></motion.div>
        </div>
        <div className="progress-text">
          {Math.round(progressPercentage)}% Complete
        </div>
      </div>
      
      <ul className="todo-list">
        <AnimatePresence>
          {filteredTodos.map((todo, index) => (
            <motion.li 
              key={todo.id} 
              className={`${todo.completed ? 'completed' : ''} ${editingId === todo.id ? 'editing' : ''}`}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
            >
              {editingId === todo.id ? (
                <div className="edit-container">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyPress={(e) => handleEditKeyPress(e, todo.id)}
                    autoFocus
                  />
                  <motion.button 
                    onClick={() => saveEdit(todo.id)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Save
                  </motion.button>
                  <motion.button 
                    onClick={cancelEdit}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Cancel
                  </motion.button>
                </div>
              ) : (
                <>
                  <div className="todo-content" onClick={() => toggleComplete(todo.id)}>
                    <motion.span 
                      className="todo-text"
                      animate={{ 
                        textDecoration: todo.completed ? "line-through" : "none",
                        opacity: todo.completed ? 0.7 : 1
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      {todo.text}
                    </motion.span>
                    {todo.dueDate && (
                      <motion.span 
                        className={`due-date ${new Date(todo.dueDate) < new Date() && !todo.completed ? 'overdue' : ''}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                      >
                        📅 {new Date(todo.dueDate).toLocaleDateString()}
                      </motion.span>
                    )}
                  </div>
                  <div className="todo-actions">
                    <motion.button 
                      onClick={() => startEditing(todo.id, todo.text)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      Edit
                    </motion.button>
                    <motion.button 
                      onClick={() => deleteTodo(todo.id)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      Delete
                    </motion.button>
                  </div>
                </>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      
      <motion.div 
        className="todo-stats"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <p>{remainingTodos} {remainingTodos === 1 ? 'item' : 'items'} left</p>
      </motion.div>
      
      {/* Floating Action Button */}
      <motion.button
        className="fab"
        onClick={() => setShowAddForm(!showAddForm)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={{ rotate: showAddForm ? 45 : 0 }}
      >
        +
      </motion.button>
    </div>
  );
}

export default TodoList;