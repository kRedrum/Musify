import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm'
import { ApiKey } from './ApiToken'
import { PolicyUser } from './PolicyUser'

@Entity({ name: 'Users' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'text', nullable: false, unique: true })
  name!: string

  @Column({ type: 'varchar', nullable: false })
  password!: string

  @Column({ type: 'datetime', nullable: true })
  last_login!: Date | null

  @Column({ type: 'datetime', nullable: true })
  last_activity!: Date | null

  @CreateDateColumn()
  createdAt!: Date

  @UpdateDateColumn()
  updatedAt!: Date

  @OneToMany(() => ApiKey, (apiKey) => apiKey.user)
  apiKeys?: ApiKey[]

  @OneToMany(() => PolicyUser, (policyUser) => policyUser.user)
  policyUsers?: PolicyUser[]
}
