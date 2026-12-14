import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm'
import { Album } from './Album'

@Entity({ name: 'Tracks' })
export class Track {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({
    type: 'boolean',
    nullable: false,
    default: false,
    comment: 'Indicates if the track file is missing from the filesystem'
  })
  isMissing!: boolean

  @Column({
    type: 'varchar',
    nullable: false,
    comment: 'Absolute filesystem path for the track'
  })
  path!: string

  @Column({ type: 'datetime', nullable: true })
  atime!: Date | null

  @Column({ type: 'datetime', nullable: true })
  ctime!: Date | null

  @Column({ type: 'datetime', nullable: true })
  mtime!: Date | null

  @Column({ type: 'bigint', nullable: true, comment: 'Size in bytes of the track file' })
  size!: number | null

  @Column({
    type: 'bigint',
    nullable: true,
    unique: true,
    comment: 'Filesystem inode number'
  })
  inode!: number | null

  @Column({ type: 'varchar', nullable: true })
  name!: string | null

  @Column({
    type: 'integer',
    nullable: true,
    comment: 'Number of the track in the album'
  })
  num!: number | null

  @Column({ type: 'integer', nullable: true })
  duration!: number | null

  @Column({ type: 'varchar', nullable: true })
  format!: string | null

  @Column({ type: 'integer', nullable: true })
  bitrate!: number | null

  @ManyToOne(() => Album, (album) => album.tracks, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'AlbumId' })
  album?: Album | null
}
