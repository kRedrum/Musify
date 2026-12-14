import { Request, Response, Router } from 'express'
import fs from 'fs'
import { ScannerService } from '../services/scanner.service'
import { ItemUpdateRequestSchema } from '../types/item.types'
import { validateRequest } from '../utils'
import { Errors } from '../const'
import ItemService from '../services/item.service'

export class ItemController {
  private readonly TAG = this.constructor.name

  constructor(
    private readonly scannerService: ScannerService,
    private readonly itemService: ItemService
  ) {}

  public registerRoutes(router: Router): void {
    router.post(`/items/scan`, this.scan)
    router.get('/items', this.getAllTracks)
  }

  private scan = async (req: Request, res: Response): Promise<Response> => {
    const musicFolder = process.env.MUSIC_PATH
    const data = validateRequest(req, ItemUpdateRequestSchema)
    if (!data) {
      return res.status(400).json({
        message: Errors.VALIDATION_ERROR.message
      })
    }

    if (!musicFolder || !fs.existsSync(musicFolder)) {
      return res.status(400).json({
        message: Errors.SCAN_PATH_NOT_FOUND.message
      })
    }

    await this.scannerService.scan(musicFolder)
    return res.status(200)
  }

  private getAllTracks = async (req: Request, res: Response): Promise<Response> => {
    const data = await this.itemService.list()
    // pagination
    return res.status(200).json()
  }

  private updateItem = (): void => {
    /**
     * TODO:
     * can be updated with provided value
     * can be quick matched using metadat provider
     */
  }
}
