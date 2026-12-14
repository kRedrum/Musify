import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { Album } from './Album'

@Entity({ name: 'Artists' })
export class Artist {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', nullable: true })
  name!: string | null

  @Column({ type: 'date', nullable: true })
  born!: string | Date | null

  @Column({ type: 'varchar', nullable: true })
  banner!: string | null

  @Column({ type: 'text', nullable: true })
  description!: string | null

  @Column({ type: 'varchar', nullable: true })
  members!: string | null

  @Column({ type: 'varchar', nullable: true })
  area!: string | null

  @Column({ type: 'varchar', nullable: true, default: 'Person' })
  type!: string | null

  @OneToMany(() => Album, (album) => album.artist)
  albums?: Album[]
}
