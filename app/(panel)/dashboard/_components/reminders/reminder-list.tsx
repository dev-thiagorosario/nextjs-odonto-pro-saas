"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Reminder } from "@/generated/prisma/client"
import { Button } from "@/components/ui/button"
import { Plus, Trash } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { deleteReminder } from "../../_actions/delete-reminder"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ReminderContent } from "./reminder-content"



interface ReminderListProps{
  reminder: Reminder[],
}


export function ReminderList({ reminder }: ReminderListProps){

  const [open, setOpen] = useState(false)
  const router = useRouter();

  async function handleDeleteReminder(id: string) {
    const response = await deleteReminder({ reminderId: id })

    if(response.error){
      toast.error(response.error);
      return;
    }

    toast.success(response.data);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl md:text-2xl font-bold">Lembretes: </CardTitle>


          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              aria-label="Novo lembrete"
              render={<Button type="button" variant="ghost" className="w-9 p-0" />}
            >
              <Plus aria-hidden="true" className="w-5 h-5" />
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Novo lembrete</DialogTitle>
                <DialogDescription>Criar um novo lembrete</DialogDescription>
              </DialogHeader>

              <ReminderContent onSuccess={() => setOpen(false)} />
            </DialogContent>
          </Dialog>

        </CardHeader>

        <CardContent>
          {reminder.length === 0 && (
            <p className="text-sm text-gray-500">Nenhum lembrete registrado.</p>
          )}

          <ScrollArea className="h-[340px] lg:max-h-[calc(100vh-15rem)] pr-0 w-full flex-1">
          {reminder.map((item) => (
            <article
              key={item.id}
              className="flex flex-wrap flex-row items-center justify-between py-2 bg-yellow-200 mb-2 px-2"
            >
              <div className="min-w-0 flex-1 wrap-anywhere">
                <strong>{item.name}</strong>
                <p className="text-sm lg:text-base">{item.description}</p>
              </div>

            <Button className="bg-red-500 hover:bg-red-400 shadow-none rounded-full p-2"
              size="sm"
              onClick={() => handleDeleteReminder(item.id)}
            >
            <Trash className="w-5 h-5 text-white" />
          </Button>
            </article>
          ))}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
