import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm'
import { User } from './User'
import { Policy } from './Policy'

@Entity({ name: 'Users_Policies' })
export class PolicyUser {
  @PrimaryColumn({ type: 'uuid' })
  user_id!: string

  @PrimaryColumn({ type: 'uuid' })
  policy_id!: string

  @ManyToOne(() => User, (user) => user.policyUsers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: User

  @ManyToOne(() => Policy, (policy) => policy.policyUsers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'policy_id' })
  policy?: Policy
}
