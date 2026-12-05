import { useMemo, useState } from "react"
import { createDrawAssignment, isDrawAssignmentPossible } from "../engine/drawAssignment.js"
import { validateDrawSetup } from "../validation/drawSetupValidation.js"
import { clearDemoDrawAssignments, getDemoDrawAssignments, getDemoDrawExclusions, saveDemoDrawAssignments, saveDemoDrawExclusions } from "../../../data/demoRepository.js"

export function useDrawDemo(participants, groupId, initialExclusions = []) {
  const [exclusions, setExclusions] = useState(() => getDemoDrawExclusions(groupId, initialExclusions))
  const [giverId, setGiverId] = useState(participants[0]?.id ?? "")
  const [receiverId, setReceiverId] = useState(participants.find((person) => person.id !== participants[0]?.id)?.id ?? "")
  const [entryError, setEntryError] = useState("")
  const [actionError, setActionError] = useState("")
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [assignments, setAssignments] = useState(() => getDemoDrawAssignments(groupId))
  const [selectedGiverId, setSelectedGiverId] = useState(participants.find((person) => person.role === "organizer")?.id ?? participants[0]?.id ?? "")
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false)

  const validation = useMemo(() => validateDrawSetup(participants, exclusions), [participants, exclusions])
  const isPossible = useMemo(
    () => validation.isValid && isDrawAssignmentPossible(participants, exclusions),
    [participants, exclusions, validation.isValid],
  )
  const readinessError = validation.errors[0]?.message
    ?? (!isPossible ? "С этими исключениями нельзя составить полное распределение. Измените ограничения." : "")
  const isReady = validation.isValid && isPossible
  const recipientId = assignments?.find((item) => item.giverId === selectedGiverId)?.receiverId ?? null

  function addExclusion() {
    setActionError("")
    setEntryError("")
    if (!giverId || !receiverId || giverId === receiverId) {
      setEntryError("Выберите двух разных участников.")
      return
    }
    if (exclusions.some((item) => item.giverId === giverId && item.receiverId === receiverId)) {
      setEntryError("Это исключение уже добавлено.")
      return
    }
    const nextExclusions = [...exclusions, { giverId, receiverId }]
    setExclusions(nextExclusions)
    saveDemoDrawExclusions(groupId, nextExclusions)
    setIsEnvelopeOpen(false)
  }

  function removeExclusion(index) {
    const nextExclusions = exclusions.filter((_, currentIndex) => currentIndex !== index)
    setExclusions(nextExclusions)
    saveDemoDrawExclusions(groupId, nextExclusions)
    setActionError("")
    setIsEnvelopeOpen(false)
  }

  function changeGiver(nextId) {
    setGiverId(nextId)
    if (receiverId === nextId) setReceiverId(participants.find((person) => person.id !== nextId)?.id ?? "")
    setEntryError("")
  }

  function changeReceiver(nextId) {
    setReceiverId(nextId)
    setEntryError("")
  }

  function requestLaunch() {
    setActionError("")
    if (!isReady) {
      setActionError(readinessError)
      return
    }
    setShowConfirmation(true)
  }

  function cancelLaunch() {
    setShowConfirmation(false)
  }

  function confirmLaunch() {
    const nextAssignments = createDrawAssignment(participants, exclusions)
    setShowConfirmation(false)
    if (!nextAssignments) {
      setActionError("Не удалось составить распределение с этими исключениями. Измените их и попробуйте снова.")
      return
    }
    saveDemoDrawAssignments(groupId, nextAssignments)
    setAssignments(nextAssignments)
    setSelectedGiverId(participants.find((person) => person.role === "organizer")?.id ?? participants[0]?.id ?? "")
    setIsEnvelopeOpen(false)
    setActionError("")
  }

  function selectGiver(nextId) {
    setSelectedGiverId(nextId)
    setIsEnvelopeOpen(false)
  }

  function openEnvelope() {
    if (recipientId) setIsEnvelopeOpen(true)
  }

  function returnToSetup() {
    clearDemoDrawAssignments(groupId)
    setAssignments(null)
    setIsEnvelopeOpen(false)
    setShowConfirmation(false)
    setActionError("")
  }

  return {
    exclusions,
    giverId,
    receiverId,
    entryError,
    actionError,
    showConfirmation,
    assignments,
    selectedGiverId,
    isEnvelopeOpen,
    recipientId,
    isReady,
    readinessError,
    validationErrors: validation.errors,
    addExclusion,
    removeExclusion,
    changeGiver,
    changeReceiver,
    requestLaunch,
    cancelLaunch,
    confirmLaunch,
    selectGiver,
    openEnvelope,
    returnToSetup,
  }
}
