import AlbumRepository from "../repository/album.repository"

class ItemService {
  constructor (private readonly albumRepository: AlbumRepository) {}

  public list() {}
}

export default ItemService
