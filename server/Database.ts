import 'reflect-metadata'
import path from 'path'
import { DataSource, EntityTarget, ObjectLiteral, Repository } from 'typeorm'
import { logger } from './logger'
import { Album, ApiKey, Artist, Policy, PolicyUser, Tag, Track, User } from './models'

class Database {
  private readonly TAG = this.constructor.name
  private instance: DataSource | null = null

  constructor() {}

  private async initialize(): Promise<void> {
    if (!this.instance) {
      throw new Error('Database has not been initialized')
    }

    if (this.instance.isInitialized) {
      return
    }

    try {
      await this.instance.initialize()
      logger.debug(`[${this.TAG}]: Data source is initialized`)
    } catch (err) {
      logger.error(`[${this.TAG}]: Data source error occurred during initialization: ${err}`)
      process.exit(1)
    }
  }

  public getRepository<Entity extends ObjectLiteral>(entity: EntityTarget<Entity>): Repository<Entity> {
    if (!this.instance?.isInitialized) {
      throw new Error('Database has not been initialized')
    }

    return this.instance.getRepository(entity)
  }

  public getInstance(): DataSource {
    if (!this.instance) {
      throw new Error('Database has not been initialized')
    }

    return this.instance
  }

  public async close(): Promise<void> {
    if (this.instance?.isInitialized) {
      await this.instance.destroy()
    }
  }

  public async setup(dbPath: string): Promise<void> {
    this.instance = new DataSource({
      database: path.join(dbPath, 'musify.sqlite'),
      type: 'sqlite',
      entities: [Album, ApiKey, Artist, Policy, PolicyUser, Tag, Track, User]
    })

    await this.initialize()
    await this.instance.synchronize()
    logger.info(`[${this.TAG}]: Database entities are synchronized.`)
  }
}

export default new Database()
