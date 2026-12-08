import { spawn } from 'child_process'
import fs from 'fs'
import crypto from 'crypto'
import path from 'path'
import { logger } from '../logger'
import { FileMetadataTags } from '../types/file.type'
import { trackNumberReg } from '../const'
import { matchRegex } from '../utils'

class FileMetadataService {
  public readonly TAG = this.constructor.name

  constructor() {}

  private probeFile = (file_path: string) => {
    return new Promise((resolve, reject) => {
      const args = [
        '-hide_banner',
        '-loglevel',
        'fatal',
        '-show_error',
        '-show_format',
        '-show_streams',
        '-show_programs',
        '-show_chapters',
        '-show_private_data',
        '-print_format',
        'json'
      ]
      const probe = spawn('ffprobe', [...args, file_path])

      const output: string[] = []
      const error: string[] = []

      probe.stdout.setEncoding('utf8')
      probe.stderr.setEncoding('utf8')

      probe.stdout.on('data', (data) => {
        output.push(data)
      })

      probe.stderr.on('data', (data) => {
        error.push(data)
      })

      probe.on('error', (err) => {
        reject(err)
      })

      probe.on('exit', (code) => {
        if (code) {
          reject(error.join(''))
        }
      })

      probe.on('close', () => {
        try {
          resolve(JSON.parse(output.join('')))
        } catch (err) {
          reject(err)
        }
      })
    })
  }

  public extractCoverArt = (filePath: string, outputPath: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const args = ['-v', 'error', '-y', '-i', filePath, '-map', '0:v:0', '-frames:v', '1']
      const cmd = spawn('ffmpeg', [...args, outputPath])

      cmd.on('close', () => {
        logger.debug(`[${this.TAG}]: Cover art extracted successfully`)
        resolve(outputPath)
      })
      cmd.on('error', (err) => {
        logger.error(`${this.TAG}: Error on extracting cover art: ${filePath}`)
        reject(err)
      })
    })
  }

  private getFormatTag = (key: string, probedData: any): string | undefined => {
    const tags = probedData?.format?.tags
    if (!tags) {
      return undefined
    }
    const tagKey = Object.keys(tags).find((tagKey) => tagKey.toLowerCase() === key.toLowerCase())
    const tagValue = tagKey && tags[tagKey]
    if (!tagValue) {
      return undefined
    }
    return tagValue
  }

  public saveCoverArt = async (filepath: string): Promise<string | null> => {
    const hash = crypto.createHash('md5').update(filepath).digest('hex')
    const metadataPath = path.join(global.config_path, 'metadata')
    const coverPath = path.join(metadataPath, hash)
    fs.mkdirSync(coverPath, { recursive: true })
    const cover = await this.extractCoverArt(filepath, path.join(coverPath, 'cover.jpg'))
    return cover
  }

  public async getFileMetadata(filePath: string): Promise<FileMetadataTags | null> {
    if (!fs.existsSync(filePath)) {
      return null
    }

    let probeData: any
    try {
      probeData = await this.probeFile(filePath)
    } catch (error) {
      logger.error(`[${this.TAG}]: Error occurred while probing file ${path}: ${error}`)
      return null
    }

    if (!probeData?.format) {
      logger.debug(`[${this.TAG}]: No tags found in probed data for file ${filePath}`)
      return null
    }

    if (probeData.format.tags) {
      logger.debug(`[${this.TAG}]: Available tags: ${Object.keys(probeData.format.tags || []).join(', ')}`)
    }

    const format_tag_track = this.getFormatTag('track', probeData)

    const metadata = {
      format_tag_album_name: this.getFormatTag('album', probeData),
      format_tag_album_artist: this.getFormatTag('album_artist', probeData),
      format_tag_composer: this.getFormatTag('composer', probeData),
      format_tag_title: this.getFormatTag('title', probeData),
      format_tag_genre: this.getFormatTag('genre', probeData),
      format_tag_date: this.getFormatTag('date', probeData),
      format_tag_track: format_tag_track && matchRegex(trackNumberReg, format_tag_track),
      format_tag_tracktotal: this.getFormatTag('tracktotal', probeData),
      format_tag_disc: this.getFormatTag('disc', probeData),
      format_tag_disctotal: this.getFormatTag('disctotal', probeData),
      format_name: probeData.format.format_name || null,
      duration: probeData.format.duration,
      bitrate: probeData.format.bit_rate
    }

    return metadata
  }
}

export default FileMetadataService
