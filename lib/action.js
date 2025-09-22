'use server';

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { storePost, updatePostLikeStatus } from "@/lib/posts";
import { uploadImage } from "@/lib/cloudinary";

const isInvalidText = (text) => {
    return !text || !text.trim().length;
}

export async function createPost(prevState, formData) {
    let errors = [];
    const title = formData.get('title');
    const image = formData.get('image');
    const content = formData.get('content');

    if (isInvalidText(title)) {
        errors.push('Title is mandatory.');
    }

    if (isInvalidText(content)) {
        errors.push('Content is mandatory.');
    }

    if (!image) {
        errors.push('Image is mandatory.');
    }

    if (errors.length) {
        return {
            errors
        };
    }

    let imageUrl;
    try {
        imageUrl = await uploadImage(image)
    } catch (error) {
        console.log(error);
        throw new Error("Image upload failed, post was not created. Please try again later.");
    }

    await storePost({
        imageUrl,
        title,
        content,
        userId: 1
    });

    revalidatePath('/feed');
    redirect('/feed');
}

export async function togglePostLikeStatus(postId) {
    await updatePostLikeStatus(postId, 2);
    revalidatePath('/', 'layout');
}