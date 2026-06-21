const { EventEmitter } = require('events')

class TaskQueue extends EventEmitter {
  constructor() {
    super()
    this.tasks = []
    this.isRunning = false
    this.concurrency = 1
    this.processingCount = 0
  }

  add(tasks) {
    const newTasks = tasks.map((task) => ({
      id: Date.now() + Math.random().toString(36).slice(2),
      status: 'pending',
      prompt: task.prompt,
      ratio: task.ratio,
      format: task.format,
      outputMode: task.outputMode,
      source: task.source, // base64 或文件路径
      sourceType: task.sourceType, // 'clipboard' | 'file'
      result: null,
      error: null,
      ...task,
    }))
    this.tasks.push(...newTasks)
    this.emit('update', this.tasks)
    return newTasks
  }

  setConcurrency(n) {
    this.concurrency = n
  }

  async start(processFn) {
    if (this.isRunning) return
    this.isRunning = true
    this.emit('update', this.tasks)

    while (this.isRunning) {
      const pending = this.tasks.filter((t) => t.status === 'pending')
      if (pending.length === 0 && this.processingCount === 0) break

      if (this.processingCount >= this.concurrency || pending.length === 0) {
        await new Promise((resolve) => setTimeout(resolve, 100))
        continue
      }

      const task = pending[0]
      task.status = 'processing'
      this.processingCount++
      this.emit('update', this.tasks)

      this.processTask(task, processFn)
    }

    this.isRunning = false
    this.emit('update', this.tasks)
  }

  async processTask(task, processFn) {
    try {
      const result = await processFn(task)
      if (task._removed) {
        this.tasks = this.tasks.filter((t) => t.id !== task.id)
      } else {
        task.status = 'completed'
        task.result = result
      }
    } catch (error) {
      if (task._removed) {
        this.tasks = this.tasks.filter((t) => t.id !== task.id)
      } else {
        task.status = 'failed'
        task.error = error.message
        task.retryCount = (task.retryCount || 0) + 1
      }
    } finally {
      this.processingCount--
      this.emit('update', this.tasks)
    }
  }

  pause() {
    this.isRunning = false
  }

  retryFailed() {
    this.tasks
      .filter((t) => t.status === 'failed')
      .forEach((t) => {
        t.status = 'pending'
        t.error = null
      })
    this.emit('update', this.tasks)
  }

  clearCompleted() {
    this.tasks = this.tasks.filter((t) => t.status !== 'completed')
    this.emit('update', this.tasks)
  }

  removeTask(taskId) {
    const task = this.tasks.find((t) => t.id === taskId)
    if (task && task.status === 'processing') {
      task._removed = true
      return
    }
    this.tasks = this.tasks.filter((t) => t.id !== taskId)
    this.emit('update', this.tasks)
  }

  resetTask(taskId) {
    const task = this.tasks.find((t) => t.id === taskId)
    if (!task || task.status === 'processing') return
    task.status = 'pending'
    task.result = null
    task.error = null
    task.retryCount = 0
    this.emit('update', this.tasks)
  }

  getTasks() {
    return this.tasks
  }
}

module.exports = TaskQueue
