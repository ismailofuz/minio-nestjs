import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('media')
export class Media {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  originalName: string;

  @Column({ unique: true })
  objectName: string;

  @Column()
  mimetype: string;

  @Column('int')
  size: number;

  @CreateDateColumn()
  createdAt: Date;
}
