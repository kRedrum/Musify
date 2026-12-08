import { supportedAudioGlobs } from '../const.ts'
import { fdir } from 'fdir'
import { logger } from '../logger.ts'
import { Track } from '../models/Track.ts'
import fs from 'fs/promises'
import path from 'path'
import TrackRepository from '../repository/track.repository.ts'
import FileMetadataService from './file.metadata.service.ts'
import AlbumRepository from '../repository/album.repository.ts'
import { InferCreationAttributes } from 'sequelize'

export class ScannerService {
  private readonly TAG = this.constructor.name
  private isScanning = false

  constructor(
    private readonly trackRepository: TrackRepository,
    private readonly albumRepository: AlbumRepository,
    private readonly fileService: FileMetadataService
  ) {}

  public async scan(folderPath: string): Promise<void> {
    if (this.isScanning) {
      logger.warn(`[${this.TAG}]: Scan is already running, skipping scan request`)
      return
    }

    this.isScanning = true
    logger.info(`[${this.TAG}]: Starting scan for folder: ${folderPath}`)

    try {
      const existingLibraryTracks = await this.trackRepository.getAllTracks()
      const foundLibraryItems = new Set<Track['id']>()
      const files = await new fdir().withFullPaths().glob(supportedAudioGlobs).crawl(folderPath).withPromise()
      const filesWithStats = await Promise.all(
        files.map(async (file) => {
          const fileStat = await fs.stat(file)
          return {
            file,
            fileStat
          }
        })
      )

      for (const { file: filePath, fileStat } of filesWithStats) {
        let existingLibraryMatch = existingLibraryTracks.find(
          (track) => track.path === filePath && track.inode === fileStat.ino
        )
        let album = existingLibraryMatch?.album

        const fileMetadata = await this.fileService.getFileMetadata(filePath)
        if (!fileMetadata) {
          logger.info(`[${this.TAG}]: Couldn't find metadata for: ${filePath} creating/updating without it`)
        } else {
          const coverPath = await this.fileService.saveCoverArt(filePath)
          album = await this.albumRepository.createAlbum(
            fileMetadata.format_tag_album_name,
            fileMetadata.format_tag_album_artist,
            coverPath
          )

        }
        const trackFields: InferCreationAttributes<Track, { omit: 'id' }> = {
          path: filePath,
          name: path.basename(filePath),
          inode: fileStat.ino,
          atime: fileStat.atime,
          ctime: fileStat.ctime,
          mtime: fileStat.mtime,
          size: fileStat.size,
          format: path.extname(filePath),
          bitrate: parseInt(fileMetadata?.bitrate || '', 10) || null,
          duration: parseInt(fileMetadata?.duration || '', 10) || null,
          num: parseInt(fileMetadata?.format_tag_disc || '', 10),
          isMissing: false
        }

        if (!existingLibraryMatch) {
          existingLibraryMatch = existingLibraryTracks.find((track) => {
            if (track.path === filePath && track.inode !== fileStat.ino) {
              logger.debug(`[${this.TAG}]: file path is the same, but inode has changed: ${fileStat.ino}`)
              return true
            }

            if (track.path !== filePath && track.inode === fileStat.ino) {
              logger.debug(`[${this.TAG}]: file path has changed, but inode is the same: ${fileStat.ino}`)
              return true
            }
            return false
          })
          if (existingLibraryMatch) {
            foundLibraryItems.add(existingLibraryMatch.id)
            await this.trackRepository.update(existingLibraryMatch, trackFields)
          }
        } else {
          const createdTrack = await this.trackRepository.create(trackFields)
          foundLibraryItems.add(createdTrack.id)
        }
      }

      await this.trackRepository.updateTracksMissingIds([...foundLibraryItems])
      const missingTracksCount = existingLibraryTracks.filter(
        (track) => !foundLibraryItems.has(track.id)
      ).length
      logger.info(`[${this.TAG}]: Marked ${missingTracksCount} tracks as missing`)
    } finally {
      this.isScanning = false
    }
  }
}
