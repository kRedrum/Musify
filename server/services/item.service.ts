import AlbumRepository from "../repository/album.repository"

class ItemService {
  constructor (private readonly albumRepository: AlbumRepository) {}

  public create() {}
}

export default ItemService
