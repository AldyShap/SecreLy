function exclusionKey(giverId, receiverId) {
  return `${giverId}\u0000${receiverId}`
}

function shuffled(items, random) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const value = Number(random())
    const safeValue = Number.isFinite(value) ? Math.min(Math.max(value, 0), 0.999999999) : 0
    const swapIndex = Math.floor(safeValue * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

function solve(participants, exclusions, random, randomize) {
  const ids = participants.map((participant) => participant.id)
  if (ids.length < 2 || ids.some((id) => !id) || new Set(ids).size !== ids.length) return null

  const excludedPairs = new Set(exclusions.map(({ giverId, receiverId }) => exclusionKey(giverId, receiverId)))
  const assigned = new Map()
  const usedReceivers = new Set()

  function search(remainingGivers) {
    if (remainingGivers.length === 0) return true

    const candidateRows = remainingGivers.map((giverId) => ({
      giverId,
      candidates: ids.filter((receiverId) => (
        receiverId !== giverId
        && !usedReceivers.has(receiverId)
        && !excludedPairs.has(exclusionKey(giverId, receiverId))
      )),
    }))

    candidateRows.sort((left, right) => left.candidates.length - right.candidates.length)
    if (candidateRows[0].candidates.length === 0) return false

    const { giverId, candidates } = candidateRows[0]
    const choices = randomize ? shuffled(candidates, random) : candidates
    const nextGivers = remainingGivers.filter((id) => id !== giverId)

    for (const receiverId of choices) {
      assigned.set(giverId, receiverId)
      usedReceivers.add(receiverId)
      if (search(nextGivers)) return true
      usedReceivers.delete(receiverId)
      assigned.delete(giverId)
    }
    return false
  }

  if (!search(ids)) return null
  return ids.map((giverId) => ({ giverId, receiverId: assigned.get(giverId) }))
}

export function isDrawAssignmentPossible(participants, exclusions = []) {
  return solve(participants, exclusions, () => 0, false) !== null
}

export function createDrawAssignment(participants, exclusions = [], random = Math.random) {
  return solve(participants, exclusions, random, true)
}
