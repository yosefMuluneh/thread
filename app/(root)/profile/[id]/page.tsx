'use server'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { fetchTaggedInThreads, fetchUser, fetchUserThreads } from '@/lib/actions/user.actions'
import { getAuthenticatedUser } from '@/lib/auth'
import ProfileHeader from '@/components/shared/ProfileHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Image from 'next/image'
import Link from 'next/link'
import ThreadsTab from '@/components/shared/ThreadsTab'
import { profileTabs } from '@/constants'
import Comment from '@/components/forms/Comment'
import ThreadCard from '@/components/cards/ThreadCard'
import FollowButton from '@/components/shared/FollowButton'

const page = async ({ params } : { params: Promise<{ id: string }> }) => {
    const routeParams = await params;
    const user = await currentUser()

    if (!user) {
        redirect('/sign-in')
    }

   
    const userInfo = await fetchUser(routeParams.id)
    if(!userInfo?.onboarded){
        redirect('/onboarding')
    
    }



    const authenticatedUser = await getAuthenticatedUser()
    const isFollowing = (userInfo.followers ?? []).some(
        (follower: any) =>
            (follower._id ?? follower).toString() === authenticatedUser._id.toString()
    )
    const isOwnProfile = userInfo.id === user.id

    const threads = await fetchUserThreads(userInfo.id)

    //check if each thread inside threads has children
    const threadsWithReplies = threads.threads.filter((thread:any)=>thread.children.length > 0)
    //inverse the order of threadsWithReplies
    threadsWithReplies.reverse()

    const taggedIn = await fetchTaggedInThreads(userInfo.taggedIn)

    return (
        <section>
            <ProfileHeader
            accountId={userInfo.id}
            authUserId={user.id}
            name={userInfo.name}
            username={userInfo.username}
            imgUrl={userInfo.image}
            bio={userInfo.bio}
            following={isFollowing} />

        <div className='mt-9'>
            <Tabs defaultValue='threads' className='w-full'>
                <TabsList className='tab'>
                    {
                        profileTabs.map((tab)=>(
                            <TabsTrigger key={tab.label} value={tab.value} className='tab'>
                                <Image
                                src={tab.icon}
                                alt={tab.label}
                                width={24}
                                height={24}
                                className='object-contain'
                                />
                                <p className='max-sm:hidden'>{tab.label}</p>
                                {
                                    tab.label === 'Threads' && (
                                        <p className='ml-1 rounded-sm bg-light-4 px-2 py-1 !item-tiny-medium text-light-2'>
                                            {threads.threads?.length}
                                        </p>
                                    )
                                }
                            </TabsTrigger>
                        ))
                    }
                    <TabsTrigger value='following' className='tab'>
                        <p>Following</p>
                        <p className='ml-1 rounded-sm bg-light-4 px-2 py-1 !item-tiny-medium text-light-2'>
                            {userInfo.following?.length ?? 0}
                        </p>
                    </TabsTrigger>
                    <TabsTrigger value='followers' className='tab'>
                        <p>Followers</p>
                        <p className='ml-1 rounded-sm bg-light-4 px-2 py-1 !item-tiny-medium text-light-2'>
                            {userInfo.followers?.length ?? 0}
                        </p>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value='following' className='w-full text-light-1'>
                    <section className='mt-9 flex flex-col gap-5'>
                        {!userInfo.following?.length ? (
                            <p className='text-center text-gray-1'>Not following anyone yet</p>
                        ) : (
                            userInfo.following.map((person: any) => (
                                <div key={person.id} className='rounded-md border border-dark-4 p-3'>
                                    <div className='flex items-center gap-3'>
                                        <Image
                                            src={person.image}
                                            alt={person.name}
                                            width={48}
                                            height={48}
                                            className='rounded-full object-cover'
                                        />
                                        <div className='flex flex-col'>
                                            <p className='text-base-semibold text-light-1'>{person.name}</p>
                                            <p className='text-small-regular text-gray-1'>@{person.username}</p>
                                        </div>
                                        {isOwnProfile && (
                                            <div className='ml-auto'>
                                                <FollowButton
                                                    targetUserId={person.id}
                                                    initialFollowing={true}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                </TabsContent>

                <TabsContent value='followers' className='w-full text-light-1'>
                    <section className='mt-9 flex flex-col gap-5'>
                        {!userInfo.followers?.length ? (
                            <p className='text-center text-gray-1'>No followers yet</p>
                        ) : (
                            userInfo.followers.map((person: any) => (
                                <div key={person.id} className='rounded-md border border-dark-4 p-3'>
                                    <div className='flex items-center gap-3'>
                                        <Image
                                            src={person.image}
                                            alt={person.name}
                                            width={48}
                                            height={48}
                                            className='rounded-full object-cover'
                                        />
                                        <div className='flex min-w-0 flex-col'>
                                            <p className='text-base-semibold text-light-1'>{person.name}</p>
                                            <p className='text-small-regular text-gray-1'>@{person.username}</p>
                                        </div>
                                        <Link href={`/profile/${person.id}`} className='ml-auto text-small-semibold text-blue'>
                                            View profile
                                        </Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                </TabsContent>

                <TabsContent  value='threads' className='w-full text-light-1'>
                {
                threads.threads.reverse().length === 0 ? 
                     <div className='flex mt-10 justify-center w-full'>
                         <p className='font-semibold'> No threads yet</p> 
                     </div>  :
                     <div className='mt-9 flex flex-col gap-5'>
                        {

                         threads.threads.map((thread:any)=>(
                                 <ThreadCard
                                 key={thread._id}
                                 id={thread._id}
                                 currentUserId={user.id}
                                 parentId={thread.parentId}
                                 content={thread.text}
                                 imageUrl={thread.imageUrl}
                                 author={ thread.author}
                                 community={thread.community}
                                 createdAt={thread.createdAt}
                                 comments={thread.children}
                                 upvotes={thread.upvotes}
                                 />
                            
                         ))
                        }
                         
                     </div>
                    }
                </TabsContent>

                <TabsContent value='replies' className='w-full text-light-1'>

                    {
                     
                      threadsWithReplies.length === 0 ?
                      <div key='no-replies' className='flex mt-10 justify-center w-full'>
       
                      <p className='font-semibold'> No replies yet</p> 
                  </div>  : 

                       threadsWithReplies.map((thread:any)=>(
                            <div key={thread.id} >
                                
                                <section className='relative'>
                                    <div>
                                    <ThreadCard
                                        key={thread._id}
                                        id={thread._id}
                                        currentUserId={user?.id}
                                        parentId={thread.parentId}
                                        content={thread.text}
                                        imageUrl={thread.imageUrl}
                                        author={thread.author}
                                           
                                        community={thread.community}
                                        createdAt={thread.createdAt}
                                        comments={thread.children}
                                        upvotes={thread.upvotes}
                                            />
                                    </div>
        

                                    <div className='mb-10 mt-5'>
                                        {
                                            thread.children.map((childItem: any)=>(
                                                <div key={childItem._id} className='mb-5'>

                                                    <ThreadCard
                                                        id={childItem._id}
                                                        currentUserId={user?.id}
                                                        parentId={childItem.parentId}
                                                        content={childItem.text}
                                                        imageUrl={childItem.imageUrl}
                                                        author={childItem.author}
                                                        community={childItem.community}
                                                        createdAt={childItem.createdAt}
                                                        comments={childItem.children}
                                                        upvotes={childItem.upvotes}
                                                        isComment
                                                />
                                                </div>
                                            ))
                                        }
                                    </div>
                                </section>
                                

                            </div>
                            )
                        )
                    }
                </TabsContent>
                
                <TabsContent value='tagged' className='w-full text-light-1'>
                    {
                     taggedIn.length === 0 ? 
                     <div className='flex mt-10 justify-center w-full'>

                         <p className='font-semibold'> Tagged in no threads yet</p> 
                     </div>
                                    :
                        taggedIn.map((thread:any)=>(
                            <div key={thread.id}>
                                <ThreadCard
                                    id={thread._id}
                                    currentUserId={user.id}
                                    parentId={thread.parentId}
                                    content={thread.text}
                                    imageUrl={thread.imageUrl}
                                    author={thread.author}
                                    community={thread.community}
                                    createdAt={thread.createdAt}
                                    comments={thread.children}
                                    upvotes={thread.upvotes}
                                />
                            </div>
                        ))
                    }
                </TabsContent>


                   
                
            </Tabs>
        </div>
    </section>
        )
}

export default page