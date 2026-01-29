import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";

import { GET_PROFILE_DATA } from "../graphql/queries/profileQueries";
import { UPDATE_PROFILE } from "../graphql/mutations/profileMutations";
import { UPLOAD_IMAGE } from "../graphql/mutations/uploadMutations";

import { Button } from "@/components/ui/button";
import { LogOut, Edit, Save, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import useAuth from "../hooks/useAuth";

export default function ProfilePage() {
  const { user, logout } = useAuth();

  const { data, loading, error } = useQuery(GET_PROFILE_DATA, {
    variables: { userId: user?.id },
    skip: !user,
  });

  const [updateProfile] = useMutation(UPDATE_PROFILE);
  const [uploadImage] = useMutation(UPLOAD_IMAGE);

  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // All fields in one state
  const [form, setForm] = useState({
    name: "",
    email: "",
    profileUrl: "",
  });

  if (loading) return <p className="text-center">Loading...</p>;
  if (error) return <p className="text-center text-red-500">{error.message}</p>;

  const profile = data.me;
  const totalPosts = data.getMyPosts.length;
  const followers = data.followerCount;
  const following = data.followingCount;

  // Fill form from backend
  const startEditing = () => {
    setForm({
      name: profile.name,
      email: profile.email,
      profileUrl: profile.profileUrl,
    });
    setIsEditing(true);
  };

  // Upload image → preview → save cloud URL
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local preview
    const preview = URL.createObjectURL(file);
    setForm((f) => ({ ...f, profileUrl: preview }));

    setIsUploading(true);

    try {
      // Upload to GraphQL → Cloudinary
      const { data } = await uploadImage({
        variables: { file },
      });

      setForm((f) => ({ ...f, profileUrl: data.uploadImage }));
    } catch (error) {
      console.error("Image upload error:", error);
    }

    setIsUploading(false);
  };

  // Save profile
  const handleSave = async () => {
    try {
      await updateProfile({
        variables: {
          name: form.name,
          email: form.email,
          profileUrl: form.profileUrl,
        },
        refetchQueries: [
          { query: GET_PROFILE_DATA, variables: { userId: user.id } },
        ],
      });

      setIsEditing(false);
    } catch (err) {
      console.error("Profile update error:", err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 mt-6">
      <div className="flex flex-col items-center gap-8">

        {/* PROFILE IMAGE */}
        <div className="flex flex-col items-center gap-3">
          <img
            src={isEditing ? form.profileUrl : profile.profileUrl}
            alt="Profile"
            className="
              w-32 h-32 rounded-full object-cover shadow
              border-2 border-gray-300 dark:border-gray-700
              bg-gray-200 dark:bg-gray-800
            "
          />

          {isEditing && (
            <>
              <Button
                type="button"
                variant="secondary"
                onClick={() => document.getElementById("uploadInput").click()}
                disabled={isUploading}
              >
                {isUploading ? "Uploading..." : "Change Photo"}
              </Button>

              <input
                id="uploadInput"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </>
          )}
        </div>

        {/* -------- VIEW MODE -------- */}
        {!isEditing && (
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold dark:text-white">{profile.name}</h1>
            <p className="text-gray-600 dark:text-gray-300">{profile.email}</p>

            <div className="flex justify-center gap-6 mt-3 text-gray-700 dark:text-gray-300">
              <p><strong>{totalPosts}</strong> Posts</p>
              <p><strong>{followers}</strong> Followers</p>
              <p><strong>{following}</strong> Following</p>
            </div>

            <div className="flex justify-center gap-4 pt-4">
              <Button className="flex gap-2" onClick={startEditing}>
                <Edit size={18} /> Edit Profile
              </Button>

              <Button variant="destructive" className="flex gap-2" onClick={logout}>
                <LogOut size={18} /> Logout
              </Button>
            </div>
          </div>
        )}

        {/* -------- EDIT MODE -------- */}
        {isEditing && (
          <div className="w-full max-w-md space-y-4">

            <div>
              <Label className="dark:text-gray-300">Name</Label>
              <Input
                className="dark:bg-gray-800 dark:text-white"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <Label className="dark:text-gray-300">Email</Label>
              <Input
                className="dark:bg-gray-800 dark:text-white"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="flex justify-center gap-4 pt-4">
              <Button
                type="button"
                onClick={handleSave}
                disabled={isUploading}
                className="flex gap-2"
              >
                {isUploading ? (
                  "Uploading..."
                ) : (
                  <>
                    <Save size={18} /> Save Changes
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsEditing(false)}
                className="flex gap-2"
              >
                <X size={18} /> Cancel
              </Button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
