import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { Track } from './Track'
import { Artist } from './Artist'

@Entity({ name: 'Albums' })
@Index(['name', 'artistId'], { unique: true })
export class Album {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', nullable: true, comment: 'Display title for the album entry' })
  title!: string | null

  @Column({ type: 'varchar', nullable: true })
  name!: string | null

  @Column({ type: 'varchar', nullable: true })
  cover!: string | null

  @Column({ type: 'integer', nullable: false, default: 0 })
  length!: number

  @Column({ type: 'varchar', nullable: true, comment: 'Digital, CD, Vinyl FLAC' })
  format!: string | null

  @Column({ type: 'varchar', nullable: true })
  language!: string | null

  @Column({ type: 'integer', nullable: true })
  disctotal!: number | null

  @Column({ type: 'varchar', nullable: true })
  genre!: string | null

  @Column({ type: 'date', nullable: true })
  released_at!: string | Date | null

  @Column({ type: 'varchar', nullable: false, default: 'Album', comment: 'Album, EP' })
  type!: string

  @Column({ name: 'ArtistId', type: 'uuid', nullable: true })
  artistId!: string | null

  @ManyToOne(() => Artist, (artist) => artist.albums, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ArtistId' })
  artist?: Artist | null

  @OneToMany(() => Track, (track) => track.album)
  tracks?: Track[]
}
