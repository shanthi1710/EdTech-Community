import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { useNavigate, useParams } from "react-router-dom";

import { GET_POST_BY_ID } from "../graphql/queries/getPostById";
import { UPDATE_POST } from "../graphql/mutations/updatePost";
import { UPLOAD_IMAGE } from "../graphql/mutations/uploadMutations";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save, X, Upload } from "lucide-react";

export default function EditPost() {
  // ---------------------
  // ALL HOOKS AT THE TOP
  // ---------------------
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    contentURL: "",
    caption: "",
    textContent: "",
  });

  const isInitialized = useRef(false);
  const [isUploading, setIsUploading] = useState(false);

  const { data, loading, error } = useQuery(GET_POST_BY_ID, {
    variables: { id },
    fetchPolicy: "network-only",
  });
  console.log("Post-data:->",data)

  const [updatePost] = useMutation(UPDATE_POST);
  const [uploadImage] = useMutation(UPLOAD_IMAGE);

  // -----------------------------------
  // SAFE EFFECT — RUNS ONLY WHEN DATA IS READY
  // -----------------------------------
  useEffect(() => {
    if (!data?.getPostById || isInitialized.current) return;

    const p = data.getPostById;

    setForm({
      caption: p.caption || "",
      textContent: p.textContent || "",
      contentURL: p.contentURL || "",
    });

    isInitialized.current = true;
  }, [data]);

  // -----------------------------------

  if (loading) return <p className="text-center mt-6">Loading...</p>;
  if (error) return <p className="text-center text-red-500">{error.message}</p>;

  // ************************************
  // BELOW THIS LINE IS ONLY JSX + EVENTS
  // ************************************

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setForm((prev) => ({ ...prev, contentURL: preview }));

    setIsUploading(true);
    const { data } = await uploadImage({ variables: { file } });
    setForm((prev) => ({ ...prev, contentURL: data.uploadImage }));
    setIsUploading(false);
  };

  const handleSave = async () => {
    await updatePost({
      variables: {
        id,
        contentURL: form.contentURL,
        caption: form.caption,
        textContent: form.textContent,
      },
    });

    navigate("/my-post");
  };

  return (
    <div className="max-w-3xl mx-auto p-6 mt-6">
      <h1 className="text-3xl font-bold dark:text-white mb-6">Edit Post</h1>

      <div className="space-y-6 bg-white dark:bg-gray-900 p-6 rounded-lg shadow">

        {form.contentURL && (
          <img
            src={form.contentURL}
            className="w-full max-h-96 object-cover rounded"
            alt="Post"
          />
        )}

        <div className="flex flex-col gap-4">
          <Label>Change Image</Label>
          <Button
            variant="secondary"
            className="mt-2"
            onClick={() => document.getElementById("imgUpload").click()}
          >
            <Upload size={18} /> Upload Image
          </Button>

          <input
            id="imgUpload"
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleImageChange}
          />

          {isUploading && (
            <p className="text-blue-500 text-sm mt-2">Uploading image...</p>
          )}
        </div>

        <div>
          <Label>Caption</Label>
          <Input
            value={form.caption}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, caption: e.target.value }))
            }
          />
        </div>

        <div>
          <Label>Description</Label>
          <Textarea
            value={form.textContent}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, textContent: e.target.value }))
            }
            className="min-h-[100px]"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <Button onClick={handleSave} className="flex gap-2">
            <Save size={18} /> Save Changes
          </Button>

          <Button
            variant="secondary"
            className="flex gap-2"
            onClick={() => navigate(-1)}
          >
            <X size={18} /> Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
