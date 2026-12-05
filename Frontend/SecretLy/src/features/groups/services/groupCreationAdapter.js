// Единственная точка преобразования значений формы в будущий входной объект.
// Сопоставление с API-контрактом добавляется после его согласования с Backend.
export function toGroupCreationInput(values) {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    giftBudget: Number(values.budget),
    exchangeDate: values.exchangeDate,
  }
}
