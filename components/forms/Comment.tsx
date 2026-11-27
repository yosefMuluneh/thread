'use client'
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useForm } from 'react-hook-form';
import { CommentValidation } from '@/lib/validations/thread'
import * as z from 'zod'
import { Input } from '../ui/input'
import { usePathname, useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { addComment } from '@/lib/actions/thread.actions'
import Image from "next/image";


interface Props{
    threadId:string,
    currentUserImage:string,
    currentUserId: string
}
const Comment = ({threadId, currentUserImage, currentUserId}:Props) => {
    const pathname = usePathname()
    const form = useForm({
        resolver: zodResolver(CommentValidation),
        defaultValues:{
          thread: '',
                }
    })

    const onSubmit = async (value: z.infer<typeof CommentValidation>) => {
        try {
          await addComment(threadId, value.thread, currentUserId, pathname);
          form.reset();
        } catch (error) {
          form.setError('thread', {
            type: 'server',
            message: error instanceof Error ? error.message : 'Unable to add comment. Please try again.',
          });
        }
      }

  return (
    <Form {...form}>
    <form onSubmit={form.handleSubmit(onSubmit)} 
    className="comment-form">
      <FormField
        control={form.control}
        name="thread"
        render={({ field }) => (
          <FormItem className='flex items-center gap-3 w-full'> 
            <FormLabel >
             <Image src={currentUserImage}
             alt="profile image"
             width={48}
             height={48}
             className="rounded-full object-cover"/>
            </FormLabel>
            <FormControl className='border-none bg-transparent'>
              <Input
              type="text"
              placeholder="Comment here..."
              className="no-focus text-light-1 outline-none"
              {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <Button type='submit' className='comment-form_btn' disabled={form.formState.isSubmitting}> 
        {form.formState.isSubmitting ? 'Replying...' : 'Reply'}
      </Button>
      </form>
      </Form>
  )
}

export default Comment