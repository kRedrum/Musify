import { Album } from '../models/Album'
import { logger } from '../logger'
import { Repository } from 'typeorm'

class AlbumRepository extends Repository<Album> {
  private readonly TAG = this.constructor.name

  public findByName = async (
    name: string | undefined,
    artistName: string | undefined
  ): Promise<Album | null> => {
    if (!name) return null

    const qb = this.createQueryBuilder('album')
      .leftJoinAndSelect('album.artist', 'artist')
      .where('album.name = :name', { name })

    if (artistName) {
      qb.andWhere('artist.name = :artistName', { artistName })
    }

    return qb.getOne()
  }

  public updateAlbum = async (existingAlbum: Album, newAlbum: Partial<Album>): Promise<void> => {
    const updatedFields: string[] = []

    if (newAlbum?.genre && existingAlbum.genre !== newAlbum.genre) {
      existingAlbum.genre = newAlbum.genre
      updatedFields.push('genre')
    }
    if (newAlbum?.disctotal != null && existingAlbum.disctotal !== newAlbum.disctotal) {
      existingAlbum.disctotal = newAlbum.disctotal
      updatedFields.push('disctotal')
    }

    if (updatedFields.length > 0) {
      await this.save(existingAlbum)
      logger.info(`[${this.TAG}]: Updated album metadata: ${updatedFields.join(', ')}`)
    }
  }

  public createAlbum = async (
    name: string | undefined,
    artistName: string | undefined,
    cover: string | null
  ): Promise<Album | undefined> => {
    if (!name && !artistName) {
      return undefined
    }
    let album = await this.findByName(name, artistName)

    if (!album) {
      album = await this.save(
        this.create({
          name: name ?? null,
          cover
        })
      )
    }

    return album ?? undefined
  }
}

export default AlbumRepository
