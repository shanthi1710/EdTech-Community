import { useState } from "react";
import { useMutation } from "@apollo/client";

import { CREATE_POST } from "../graphql/mutations/createPostMutation";
import { UPLOAD_IMAGE } from "../graphql/mutations/uploadMutations";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ImagePlus, Loader2 } from "lucide-react";

export default function CreatePostPage() {
  const [createPost] = useMutation(CREATE_POST);
  const [uploadImage] = useMutation(UPLOAD_IMAGE);

  const [form, setForm] = useState({
    contentURL: "",
    textContent: "",
    caption: "",
  });

  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [posting, setPosting] = useState(false);

  // Handle image upload
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local preview
    const localURL = URL.createObjectURL(file);
    setPreview(localURL);

    setUploading(true);

    try {
      const { data } = await uploadImage({ variables: { file } });
      setForm((prev) => ({ ...prev, contentURL: data.uploadImage }));
    } catch (err) {
      console.error("Upload failed:", err);
    }

    setUploading(false);
  };

  const handleSubmit = async () => {
    setPosting(true);
    try {
      await createPost({
        variables: {
          contentURL: form.contentURL,
          textContent: form.textContent,
          caption: form.caption,
        },
      });

      // Reset form
      setForm({ contentURL: "", caption: "", textContent: "" });
      setPreview(null);

      alert("Post created successfully!");
    } catch (err) {
      console.error("Create Post Error:", err);
      alert("Failed to create post!");
    }
    setPosting(false);
  };

  return (
    <div className="max-w-xl mx-auto p-2 mt-20 bg-white dark:bg-gray-900 rounded-xl shadow">
      <div
        className="
    fixed top-0 right-0 z-50
    bg-white dark:bg-gray-900
    border-b border-gray-200 dark:border-gray-700
    shadow-sm
  "
        style={{
          left: "256px",
          width: "calc(100% - 256px)",
        }}
      >
        <div className="px-5 py-5 flex items-center justify-between">
          <div className="w-1/3">
            <h1 className="text-xl font-bold dark:text-white">Create a Post</h1>
          </div>
        </div>
      </div>

      {/* IMAGE UPLOAD */}
      <div className="mb-5">
        <Label className="dark:text-gray-300">Upload Image (optional)</Label>

        <div className="mt-2 border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center dark:border-gray-700">
          {!preview ? (
            <div className="text-center">
              <ImagePlus className="mx-auto mb-2 text-gray-400" size={40} />
              <p className="text-gray-400">Click to upload image</p>
            </div>
          ) : (
            <img
              src={preview}
              alt="Preview"
              className="w-full rounded-lg object-cover shadow"
            />
          )}

          <input
            type="file"
            accept="image/*"
            className="hidden"
            id="postImage"
            onChange={handleImageUpload}
          />

          <Button
            type="button"
            variant="secondary"
            className="mt-3"
            onClick={() => document.getElementById("postImage").click()}
            disabled={uploading}
          >
            {uploading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              "Choose Image"
            )}
          </Button>
        </div>
      </div>

      {/* CAPTION */}
      <div className="mb-5">
        <Label className="dark:text-gray-300">Caption</Label>
        <Input
          className="dark:bg-gray-800 dark:text-white"
          value={form.caption}
          onChange={(e) => setForm({ ...form, caption: e.target.value })}
          placeholder="Write a caption..."
        />
      </div>

      {/* TEXT CONTENT */}
      <div className="mb-6">
        <Label className="dark:text-gray-300">Text Content</Label>
        <Textarea
          className="dark:bg-gray-800 dark:text-white"
          value={form.textContent}
          onChange={(e) => setForm({ ...form, textContent: e.target.value })}
          placeholder="Write your content..."
          rows={4}
        />
      </div>

      {/* SUBMIT BUTTON */}
      <Button
        className="w-full flex gap-2"
        onClick={handleSubmit}
        disabled={uploading || posting}
      >
        {posting ? (
          <Loader2 className="animate-spin" size={18} />
        ) : (
          "Publish Post"
        )}
      </Button>
    </div>
  );
}
