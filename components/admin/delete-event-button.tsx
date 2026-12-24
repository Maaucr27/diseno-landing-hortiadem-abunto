'use client'

import { useState, useTransition } from 'react'
import { Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { deleteEvent } from '@/app/actions/events'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { adminGhostButton } from './styles'

export function DeleteEventButton({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteEvent(id)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(`Evento "${title}" eliminado`)
      setOpen(false)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Eliminar ${title}`}
            className={`size-9 hover:border-red-300/40 hover:bg-red-500/20 hover:text-red-100 ${adminGhostButton}`}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        }
      />
      <AlertDialogContent className="glass-green-strong rounded-3xl border-white/20 text-emerald-50">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-serif text-2xl font-medium">
            ¿Eliminar evento?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-emerald-100/75">
            Se eliminará &quot;{title}&quot; de la agenda y de la cuenta regresiva en el sitio. Esta
            acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className={adminGhostButton}>Cancelar</AlertDialogCancel>
          <Button
            type="button"
            disabled={pending}
            onClick={handleConfirm}
            className="rounded-full bg-red-500/85 px-5 text-white hover:bg-red-500"
          >
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Eliminar
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
