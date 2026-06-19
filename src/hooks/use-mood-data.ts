import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createEntry,
  createTag,
  deleteEntry,
  deleteTag,
  fetchEntries,
  fetchInsights,
  fetchTags,
  updateEntry,
} from "@/lib/api"
import type { NewEntryInput } from "@/lib/types"

const RANGE = 365

export function useEntries(days = RANGE) {
  return useQuery({
    queryKey: ["entries", days],
    queryFn: () => fetchEntries(days),
  })
}

export function useTags() {
  return useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
  })
}

export function useInsights(days = 90) {
  return useQuery({
    queryKey: ["insights", days],
    queryFn: () => fetchInsights(days),
  })
}

export function useCreateEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: NewEntryInput) => createEntry(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["entries"] })
      void qc.invalidateQueries({ queryKey: ["insights"] })
    },
  })
}

export function useUpdateEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<NewEntryInput> }) =>
      updateEntry(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["entries"] })
      void qc.invalidateQueries({ queryKey: ["insights"] })
    },
  })
}

export function useDeleteEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteEntry(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["entries"] })
      void qc.invalidateQueries({ queryKey: ["insights"] })
    },
  })
}

export function useCreateTag() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { label: string; category: string; color?: string }) => createTag(input),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["tags"] }),
  })
}

export function useDeleteTag() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteTag(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["tags"] }),
  })
}
