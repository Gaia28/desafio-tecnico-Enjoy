import { describe, it, expect } from 'vitest'
import { Entity } from '../entity'
import { UniqueEntityID } from '../unique-entity-id'

// Entity é abstrata e tem construtor protected: esta subclasse existe só para o teste.
class TestEntity extends Entity<Record<string, never>> {
  static create(id?: UniqueEntityID) {
    return new TestEntity({}, id)
  }
}

describe('Entity.equals', () => {
  it('considera iguais entidades com o mesmo id em instâncias diferentes de UniqueEntityID', () => {
    const a = TestEntity.create(new UniqueEntityID('x'))
    const b = TestEntity.create(new UniqueEntityID('x'))

    expect(a.equals(b)).toBe(true)
  })

  it('considera diferentes entidades com ids diferentes', () => {
    const a = TestEntity.create(new UniqueEntityID('x'))
    const b = TestEntity.create(new UniqueEntityID('y'))

    expect(a.equals(b)).toBe(false)
  })

  it('considera uma entidade igual a ela mesma', () => {
    const a = TestEntity.create()

    expect(a.equals(a)).toBe(true)
  })
})
