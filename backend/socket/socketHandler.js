const socketHandler = (io, isProd = false) => {
  io.on('connection', (socket) => {
    if (!isProd) console.log(`🔌 Socket connected: ${socket.id}`);

    // User joins a board room — only receives updates for this board
    socket.on('joinBoard', (boardId) => {
      socket.join(boardId);
      if (!isProd) console.log(`📋 Socket ${socket.id} joined board: ${boardId}`);
    });

    // User leaves a board room
    socket.on('leaveBoard', (boardId) => {
      socket.leave(boardId);
      if (!isProd) console.log(`📋 Socket ${socket.id} left board: ${boardId}`);
    });

    // Broadcast task update to all other users in the same board room
    socket.on('taskUpdated', (data) => {
      // data: { boardId, task }
      socket.to(data.boardId).emit('taskUpdated', data.task);
    });

    // Broadcast new task to board room
    socket.on('taskCreated', (data) => {
      // data: { boardId, task }
      socket.to(data.boardId).emit('taskCreated', data.task);
    });

    // Broadcast task deletion to board room
    socket.on('taskDeleted', (data) => {
      // data: { boardId, taskId }
      socket.to(data.boardId).emit('taskDeleted', data.taskId);
    });

    socket.on('disconnect', () => {
      if (!isProd) console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;
