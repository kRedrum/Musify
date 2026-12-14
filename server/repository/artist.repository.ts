import { Repository } from 'typeorm'
import { Artist } from '../models/Artist'

class ArtistRepository extends Repository<Artist> {
  private readonly TAG = this.constructor.name

}

export default ArtistRepository
