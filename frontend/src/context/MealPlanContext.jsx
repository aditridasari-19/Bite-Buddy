import React, { createContext, useContext, useEffect, useState } from 'react';

const MealPlanContext = createContext();

function tomorrowIso(offsetDays = 1) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

// Holds the user's draft MealPass schedule built directly from restaurant menus.
// Persists in localStorage so users can browse multiple restaurants and assign dates seamlessly.
export function MealPlanProvider({ children }) {
  const [draftDays, setDraftDays] = useState(() => {
    const saved = localStorage.getItem('bitebuddy_mealpass_draft');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('bitebuddy_mealpass_draft', JSON.stringify(draftDays));
  }, [draftDays]);

  function getNextSuggestedDate() {
    if (draftDays.length === 0) return tomorrowIso(1);
    const sorted = [...draftDays].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
    const last = new Date(`${sorted[sorted.length - 1].scheduledDate}T00:00:00`);
    last.setDate(last.getDate() + 1);
    return last.toISOString().split('T')[0];
  }

  function addMealToDraft(food, restaurant, scheduledDate) {
    const rest = restaurant || food.restaurant;
    const entryDate = scheduledDate || getNextSuggestedDate();
    const entry = {
      draftId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      scheduledDate: entryDate,
      foodItemId: food.id,
      name: food.name,
      price: Number(food.price),
      imageUrl: food.imageUrl,
      portionSize: food.portionSize,
      restaurantId: rest.id,
      restaurantName: rest.name,
    };
    setDraftDays((prev) =>
      [...prev, entry].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
    );
    return entry;
  }

  function updateDraftDate(draftId, newDate) {
    setDraftDays((prev) =>
      prev
        .map((item) => (item.draftId === draftId ? { ...item, scheduledDate: newDate } : item))
        .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
    );
  }

  function replaceDraftMeal(draftId, food, restaurant) {
    const rest = restaurant || food.restaurant;
    setDraftDays((prev) =>
      prev.map((item) =>
        item.draftId === draftId
          ? {
              ...item,
              foodItemId: food.id,
              name: food.name,
              price: Number(food.price),
              imageUrl: food.imageUrl,
              portionSize: food.portionSize,
              restaurantId: rest.id,
              restaurantName: rest.name,
            }
          : item
      )
    );
  }

  function removeDraftDay(draftId) {
    setDraftDays((prev) => prev.filter((item) => item.draftId !== draftId));
  }

  function clearDraft() {
    setDraftDays([]);
  }

  const draftTotal = draftDays.reduce((sum, item) => sum + Number(item.price), 0);

  return (
    <MealPlanContext.Provider
      value={{
        draftDays,
        draftTotal,
        getNextSuggestedDate,
        addMealToDraft,
        updateDraftDate,
        replaceDraftMeal,
        removeDraftDay,
        clearDraft,
      }}
    >
      {children}
    </MealPlanContext.Provider>
  );
}

export function useMealPlan() {
  return useContext(MealPlanContext);
}
