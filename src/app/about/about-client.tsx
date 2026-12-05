'use client'

import { useState } from 'react'
import { useMarkdownRender } from '@/hooks/use-markdown-render'
import { pushAbout, type AboutData } from './services/push-about'
import LikeButton from '@/components/like-button'
import { ArticleContent } from '@/components/article-content'
import initialData from './list.json'
import { useEditPage } from '@/hooks/use-edit-page'
import { EditToolbar, EditToolbarActionButton } from '@/components/edit-toolbar'

function MarkdownPreview({ markdown }: { markdown: string }) {
	const { content, loading } = useMarkdownRender(markdown)
	return loading ? <p className='text-secondary' role='status'>预览渲染中...</p> : <>{content}</>
}

export default function AboutClient({ initialHtml }: { initialHtml: string }) {
	const [data, setData] = useState<AboutData>(initialData as AboutData)
	const [originalData, setOriginalData] = useState<AboutData>(initialData as AboutData)
	const [isPreviewMode, setIsPreviewMode] = useState(false)

	const { isEditMode, setIsEditMode, enterEditMode, isSaving, hideEditButton, keyInputRef, buttonText, handleSaveClick, handlePemChange } =
		useEditPage({
			onEnterEdit: () => setIsPreviewMode(false)
		})

	const persist = async () => {
		await pushAbout(data)
		setOriginalData(data)
		setIsPreviewMode(false)
	}

	const handleCancel = () => {
		setData(originalData)
		setIsEditMode(false)
		setIsPreviewMode(false)
	}

	return (
		<>
			<input ref={keyInputRef} type='file' accept='.pem' className='hidden' onChange={handlePemChange} />

			<div className='flex flex-col items-center justify-center px-6 pt-32 pb-12 max-sm:px-0'>
				<div className='w-full max-w-[800px]'>
					{isEditMode ? (
						isPreviewMode ? (
							<div className='space-y-6'>
								<div className='text-center'>
									<h1 className='mb-4 text-4xl font-bold'>{data.title || '标题预览'}</h1>
									<p className='text-secondary text-lg'>{data.description || '描述预览'}</p>
								</div>

								<div className='card relative p-6'>
									<div className='prose prose-sm max-w-none'><MarkdownPreview markdown={data.content} /></div>
								</div>
							</div>
						) : (
							<div className='space-y-6'>
								<div className='space-y-4'>
									<input
										type='text'
										placeholder='标题'
										className='w-full px-4 py-3 text-center text-2xl font-bold'
										value={data.title}
										onChange={e => setData({ ...data, title: e.target.value })}
									/>
									<input
										type='text'
										placeholder='描述'
										className='w-full px-4 py-3 text-center text-lg'
										value={data.description}
										onChange={e => setData({ ...data, description: e.target.value })}
									/>
								</div>

								<div className='card relative'>
									<textarea
										placeholder='Markdown 内容'
										className='min-h-[400px] w-full resize-none text-sm'
										value={data.content}
										onChange={e => setData({ ...data, content: e.target.value })}
									/>
								</div>
							</div>
						)
					) : (
						<>
							<div className='mb-12 text-center'>
								<h1 className='mb-4 text-4xl font-bold'>{data.title}</h1>
								<p className='text-secondary text-lg'>{data.description}</p>
							</div>
							<div className='card relative p-6'>
								<div className='prose prose-sm max-w-none'>
									{data.content === initialData.content ? <ArticleContent html={initialHtml} /> : <MarkdownPreview markdown={data.content} />}
								</div>
							</div>
						</>
					)}

					<div className='mt-8 flex flex-wrap items-center justify-center gap-4 text-sm'>
						<a href='https://github.com/newzi23' target='_blank' rel='noreferrer' className='hover:text-brand underline underline-offset-4'>newzi 的 GitHub</a>
						<a href='https://github.com/YYsuni/2025-blog-public' target='_blank' rel='noreferrer' className='hover:text-brand underline underline-offset-4'>YYsuni 原作仓库</a>
						<LikeButton slug='open-source' delay={0} />
					</div>
				</div>
			</div>

			<EditToolbar
				isEditMode={isEditMode}
				isSaving={isSaving}
				hideEditButton={hideEditButton}
				buttonText={buttonText}
				onEdit={enterEditMode}
				onCancel={handleCancel}
				onSave={() => handleSaveClick(persist)}
				className='fixed top-4 right-6 z-10'
				editButtonClassName='bg-white/60'
				extraEditActions={
					<EditToolbarActionButton
						onClick={() => setIsPreviewMode(prev => !prev)}
						label={isPreviewMode ? '继续编辑' : '预览'}
						disabled={isSaving}
					/>
				}
			/>
		</>
	)
}
