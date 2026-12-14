import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from 'typeorm'
import { User } from './User'

@Entity({ name: 'ApiKeys' })
export class ApiKey {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', nullable: false })
  name!: string

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  created_at!: Date

  @Column({ type: 'datetime', nullable: true })
  duration!: Date | null

  @ManyToOne(() => User, (user) => user.apiKeys, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'UserId' })
  user?: User | null
}
