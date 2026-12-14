import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { PolicyUser } from './PolicyUser'

@Entity({ name: 'Policies' })
export class Policy {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', nullable: false })
  name!: string

  @Column({ type: 'varchar', nullable: true })
  description!: string | null

  @OneToMany(() => PolicyUser, (policyUser) => policyUser.policy)
  policyUsers?: PolicyUser[]
}
