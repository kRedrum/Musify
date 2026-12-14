import path from 'path'
import Database from './Database'
import { Express } from 'express'
import { Server as NodeServer } from 'node:http'
import { logger } from './logger'

class Server {
  protected readonly TAG = this.constructor.name
  protected readonly app: Express

  constructor(app: Express) {
    this.app = app
  }

  public start(port: number, host: string, baseUrl: string): void {
    logger.info(`[${this.TAG}]: Starting server with configuration`, {
      config: {
        PORT: port,
        HOST: host,
        BASE_URL: baseUrl
      }
    })

    const server = this.app.listen(port, host, (error) => {
      if (error) {
        logger.error(`[${this.TAG}]: Error occurred while starting server: ${error}`)
      }

      logger.info(`[${this.TAG}]: Server is running on http://${host}:${port}${baseUrl}`)
    })

    // Docker/Kubernetes default
    process.on('SIGTERM', (err) => this.shutdown_handler(err, server))
    // Ctrl + C
    process.on('SIGINT', (err) => this.shutdown_handler(err, server))
  }

  public shutdown_handler(signal: string, server: NodeServer) {
    logger.info(`[${this.TAG}]: Received ${signal}. Shutting down gracefully`)
    server.close(() => {
      Database.close()
      process.exit(0)
    })

    setTimeout(() => {
      logger.error(`[${this.TAG}]: Graceful shutdown timed out. Forcing exit.`)
      process.exit(1)
    }, 10000)
  }

  public async initializeDatabase(configPath: string): Promise<void> {
    return Database.setup(path.join(configPath, 'db'))
  }
}

export default Server
