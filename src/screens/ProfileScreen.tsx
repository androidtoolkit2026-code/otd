import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { launchImageLibrary } from 'react-native-image-picker';

import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { getProfile, updateProfile, uploadPhoto } from '../services/apiService';
import type { ApiUser } from '../services/apiService';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const [profile, setProfile] = useState<ApiUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editImage, setEditImage] = useState('');
  const [editImageLocal, setEditImageLocal] = useState<{ uri: string; fileName: string; type: string } | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getProfile();
      setProfile(data);
      setEditName(data.name);
      setEditAge(String(data.age));
      setEditBio(data.bio);
      setEditImage(data.images?.[0] ?? '');
    } catch {
      setError('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async () => {
    setIsSaving(true);
    setError('');

    try {
      const parsedAge = Number(editAge);
      let imageUrl = editImage;

      // Upload new photo if one was picked locally
      if (editImageLocal) {
        setIsUploadingPhoto(true);
        imageUrl = await uploadPhoto(editImageLocal.uri, editImageLocal.fileName, editImageLocal.type);
        setIsUploadingPhoto(false);
      }

      const updated = await updateProfile({
        name: editName.trim(),
        age: Number.isNaN(parsedAge) ? undefined : parsedAge,
        bio: editBio.trim(),
        images: imageUrl.trim() ? [imageUrl.trim()] : undefined,
      });

      setProfile(updated);
      setEditImageLocal(null);
      setIsEditing(false);
    } catch (err: any) {
      setIsUploadingPhoto(false);
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const pickProfilePhoto = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
    });

    if (result.didCancel || !result.assets?.length) return;
    const asset = result.assets[0];
    if (!asset.uri) return;

    setEditImageLocal({
      uri: asset.uri,
      fileName: asset.fileName || `photo_${Date.now()}.jpg`,
      type: asset.type || 'image/jpeg',
    });
    setEditImage(asset.uri);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ScreenBackdrop />
        <ActivityIndicator color={colors.accentDeep} size="large" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.loadingScreen}>
        <ScreenBackdrop />
        <Text style={styles.errorText}>{error || 'Profile not found'}</Text>
        <PrimaryButton label="Go Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenBackdrop />
      <View style={styles.panel}>
        <View style={styles.avatarSection}>
          <Image source={{ uri: profile.images?.[0] ?? '' }} style={styles.avatar} />
          <Text style={styles.profileName}>{profile.name}, {profile.age}</Text>
          <Text style={styles.profileUsername}>@{profile.username}</Text>
        </View>

        {error ? <Text style={styles.serverError}>{error}</Text> : null}

        {isEditing ? (
          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={editName}
                onChangeText={setEditName}
                placeholder="Your name"
                placeholderTextColor={colors.textSecondary}
                editable={!isSaving}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Age</Text>
              <TextInput
                style={styles.input}
                value={editAge}
                onChangeText={setEditAge}
                keyboardType="number-pad"
                placeholder="Your age"
                placeholderTextColor={colors.textSecondary}
                editable={!isSaving}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Bio</Text>
              <TextInput
                style={[styles.input, styles.bioInput]}
                value={editBio}
                onChangeText={setEditBio}
                multiline
                numberOfLines={4}
                placeholder="About you"
                placeholderTextColor={colors.textSecondary}
                editable={!isSaving}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Profile Photo</Text>
              <Pressable style={styles.photoPicker} onPress={pickProfilePhoto}>
                {editImage ? (
                  <Image source={{ uri: editImage }} style={styles.photoPreview} />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <Text style={styles.photoPlaceholderText}>Tap to select photo</Text>
                  </View>
                )}
              </Pressable>
              {isUploadingPhoto ? <Text style={styles.uploadingText}>Uploading photo...</Text> : null}
            </View>

            <View style={styles.actions}>
              {isSaving ? (
                <ActivityIndicator color={colors.accentDeep} size="small" />
              ) : (
                <>
                  <PrimaryButton label="Save Changes" onPress={handleSave} />
                  <PrimaryButton label="Cancel" onPress={() => setIsEditing(false)} variant="ghost" />
                </>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.detailSection}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Gender</Text>
              <Text style={styles.detailValue}>{profile.gender}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Interested In</Text>
              <Text style={styles.detailValue}>{profile.interestedIn}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Bio</Text>
              <Text style={styles.detailValue}>{profile.bio}</Text>
            </View>

            <View style={styles.actions}>
              <PrimaryButton label="Edit Profile" onPress={() => setIsEditing(true)} />
              <PrimaryButton label="Back to Swipe" onPress={() => navigation.navigate('Swipe')} variant="ghost" />
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  panel: {
    backgroundColor: '#FFFFFFEC',
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: spacing.lg,
    padding: spacing.xl,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 6,
  },
  loadingScreen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  avatarSection: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    borderColor: colors.accent,
    borderRadius: 60,
    borderWidth: 3,
    height: 120,
    width: 120,
  },
  profileName: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
  },
  profileUsername: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  serverError: {
    backgroundColor: '#FDECEA',
    borderRadius: 12,
    color: '#D32F2F',
    fontSize: 13,
    fontWeight: '700',
    overflow: 'hidden',
    padding: spacing.md,
    textAlign: 'center',
  },
  errorText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  detailSection: {
    gap: spacing.md,
  },
  detailRow: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    gap: 4,
    padding: spacing.md,
  },
  detailLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  detailValue: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  form: {
    gap: spacing.lg,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    color: colors.textPrimary,
    fontSize: 16,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  bioInput: {
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  photoPicker: {
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  photoPreview: {
    height: 180,
    width: '100%',
    borderRadius: 16,
  },
  photoPlaceholder: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    height: 120,
    justifyContent: 'center',
  },
  photoPlaceholderText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  uploadingText: {
    color: colors.accentDeep,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
});
