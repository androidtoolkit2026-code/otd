import React, { useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { launchImageLibrary } from 'react-native-image-picker';

import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { registerUser, loginUser, uploadPhoto } from '../services/apiService';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type {
  Gender,
  InterestedIn,
  RootStackParamList,
} from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateProfile'>;

export function ProfileCreationScreen({ navigation }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [interestedIn, setInterestedIn] = useState<InterestedIn | null>(null);
  const [bio, setBio] = useState('');
  const [photoOne, setPhotoOne] = useState<{ uri: string; fileName: string; type: string } | null>(null);
  const [photoTwo, setPhotoTwo] = useState<{ uri: string; fileName: string; type: string } | null>(null);
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [touched, setTouched] = useState({
    username: false,
    password: false,
    name: false,
    age: false,
    gender: false,
    interestedIn: false,
    bio: false,
    profileImage: false,
  });

  const parsedAge = Number(age);
  const photos = [photoOne, photoTwo].filter(Boolean);

  const fieldErrors = {
    username:
      !username.trim()
        ? 'Username is required.'
        : username.trim().length < 3
          ? 'Username must be at least 3 characters.'
          : '',
    password:
      !password
        ? 'Password is required.'
        : password.length < 6
          ? 'Password must be at least 6 characters.'
          : '',
    name:
      !name.trim()
        ? 'Name is required.'
        : name.trim().length < 2
          ? 'Name must be at least 2 characters.'
          : '',
    age:
      !age.trim()
        ? 'Age is required.'
        : Number.isNaN(parsedAge)
          ? 'Age must be a valid number.'
          : parsedAge < 18
            ? 'Age must be at least 18.'
            : '',
    gender: !gender ? 'Gender is mandatory.' : '',
    interestedIn: !interestedIn ? 'Interested in is mandatory.' : '',
    bio:
      !bio.trim()
        ? 'Bio is required.'
        : bio.trim().length < 10
          ? 'Bio must be at least 10 characters.'
          : '',
    profileImage: photos.length < 1 ? 'At least one profile image is required.' : '',
  };

  const isFormValid = Object.values(fieldErrors).every(message => !message);

  const shouldShowError = (field: keyof typeof touched) => touched[field] || isSubmitAttempted;

  const pickPhoto = async (slot: 'one' | 'two') => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
    });

    if (result.didCancel || !result.assets?.length) {
      return;
    }

    const asset = result.assets[0];
    if (!asset.uri) return;

    const photo = {
      uri: asset.uri,
      fileName: asset.fileName || `photo_${Date.now()}.jpg`,
      type: asset.type || 'image/jpeg',
    };

    if (slot === 'one') {
      setPhotoOne(photo);
    } else {
      setPhotoTwo(photo);
    }
    setTouched(prev => ({ ...prev, profileImage: true }));
  };

  const handleSave = async () => {
    setIsSubmitAttempted(true);
    setServerError('');

    if (!isFormValid || !gender || !interestedIn) {
      return;
    }

    setIsLoading(true);

    try {
      // First register (no images yet)
      await registerUser({
        username: username.trim(),
        password,
        name: name.trim(),
        age: parsedAge,
        gender,
        interestedIn,
        bio: bio.trim(),
        images: [],
      });

      // Login to get token
      await loginUser({ username: username.trim(), password });

      // Upload photos with auth token
      const uploadedUrls: string[] = [];
      for (const photo of photos) {
        if (photo) {
          const url = await uploadPhoto(photo.uri, photo.fileName, photo.type);
          uploadedUrls.push(url);
        }
      }

      // Update profile with uploaded image URLs
      if (uploadedUrls.length > 0) {
        const { updateProfile } = require('../services/apiService');
        await updateProfile({ images: uploadedUrls });
      }

      navigation.reset({ index: 0, routes: [{ name: 'Location' }] });
    } catch (err: any) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.kavContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
      <ScreenBackdrop />
      <View style={styles.panel}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.caption}>
          Make your first impression feel real.
        </Text>

        {serverError ? <Text style={styles.serverErrorText}>{serverError}</Text> : null}

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              autoCapitalize="none"
              placeholder="Choose a username"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              value={username}
              editable={!isLoading}
              onBlur={() => setTouched(prev => ({ ...prev, username: true }))}
              onChangeText={value => {
                setUsername(value);
                setTouched(prev => ({ ...prev, username: true }));
              }}
            />
            {shouldShowError('username') && fieldErrors.username ? <Text style={styles.inputErrorText}>{fieldErrors.username}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              secureTextEntry
              placeholder="Choose a password"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              value={password}
              editable={!isLoading}
              onBlur={() => setTouched(prev => ({ ...prev, password: true }))}
              onChangeText={value => {
                setPassword(value);
                setTouched(prev => ({ ...prev, password: true }));
              }}
            />
            {shouldShowError('password') && fieldErrors.password ? <Text style={styles.inputErrorText}>{fieldErrors.password}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              placeholder="Enter your name"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              value={name}
              editable={!isLoading}
              onBlur={() => setTouched(prev => ({ ...prev, name: true }))}
              onChangeText={value => {
                setName(value);
                setTouched(prev => ({ ...prev, name: true }));
              }}
            />
            {shouldShowError('name') && fieldErrors.name ? <Text style={styles.inputErrorText}>{fieldErrors.name}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Age</Text>
            <TextInput
              keyboardType="number-pad"
              maxLength={3}
              placeholder="Enter your age"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              value={age}
              onBlur={() => setTouched(prev => ({ ...prev, age: true }))}
              onChangeText={value => {
                setAge(value);
                setTouched(prev => ({ ...prev, age: true }));
              }}
            />
            {shouldShowError('age') && fieldErrors.age ? <Text style={styles.inputErrorText}>{fieldErrors.age}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              multiline
              numberOfLines={4}
              placeholder="Tell us about yourself"
              placeholderTextColor={colors.textSecondary}
              style={[styles.input, styles.bioInput]}
              value={bio}
              onBlur={() => setTouched(prev => ({ ...prev, bio: true }))}
              onChangeText={value => {
                setBio(value);
                setTouched(prev => ({ ...prev, bio: true }));
              }}
            />
            {shouldShowError('bio') && fieldErrors.bio ? <Text style={styles.inputErrorText}>{fieldErrors.bio}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Gender</Text>
            <View style={styles.optionRow}>
              {(['male', 'female', 'other'] as Gender[]).map(option => (
                <Pressable
                  key={option}
                  style={[
                    styles.option,
                    gender === option && styles.optionSelected,
                  ]}
                  onPress={() => {
                    setGender(option);
                    setTouched(prev => ({ ...prev, gender: true }));
                  }}>
                  <Text
                    style={[
                      styles.optionLabel,
                      gender === option && styles.optionLabelSelected,
                    ]}>
                    {option}
                  </Text>
                </Pressable>
              ))}
            </View>
            {shouldShowError('gender') && fieldErrors.gender ? <Text style={styles.inputErrorText}>{fieldErrors.gender}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Interested In</Text>
            <View style={styles.optionRow}>
              {(['male', 'female', 'both'] as InterestedIn[]).map(option => (
                <Pressable
                  key={option}
                  style={[
                    styles.option,
                    interestedIn === option && styles.optionSelected,
                  ]}
                  onPress={() => {
                    setInterestedIn(option);
                    setTouched(prev => ({ ...prev, interestedIn: true }));
                  }}>
                  <Text
                    style={[
                      styles.optionLabel,
                      interestedIn === option && styles.optionLabelSelected,
                    ]}>
                    {option}
                  </Text>
                </Pressable>
              ))}
            </View>
            {shouldShowError('interestedIn') && fieldErrors.interestedIn ? <Text style={styles.inputErrorText}>{fieldErrors.interestedIn}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Profile Photo (required)</Text>
            <Pressable style={styles.photoPicker} onPress={() => pickPhoto('one')}>
              {photoOne ? (
                <Image source={{ uri: photoOne.uri }} style={styles.photoPreview} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoPlaceholderText}>Tap to select photo</Text>
                </View>
              )}
            </Pressable>
            {shouldShowError('profileImage') && fieldErrors.profileImage ? <Text style={styles.inputErrorText}>{fieldErrors.profileImage}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Second Photo (optional)</Text>
            <Pressable style={styles.photoPicker} onPress={() => pickPhoto('two')}>
              {photoTwo ? (
                <Image source={{ uri: photoTwo.uri }} style={styles.photoPreview} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoPlaceholderText}>Tap to select photo</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.actions}>
          {isLoading ? (
            <ActivityIndicator color={colors.accentDeep} size="small" />
          ) : (
            <PrimaryButton label="Create Account" onPress={handleSave} disabled={!isFormValid} />
          )}
        </View>
      </View>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  kavContainer: {
    flex: 1,
  },
  screen: {
    backgroundColor: colors.background,
    flex: 1,
    position: 'relative',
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
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  caption: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  inputErrorText: {
    color: '#D32F2F',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  serverErrorText: {
    backgroundColor: '#FDECEA',
    borderRadius: 12,
    color: '#D32F2F',
    fontSize: 13,
    fontWeight: '700',
    overflow: 'hidden',
    padding: spacing.md,
    textAlign: 'center',
  },
  form: {
    gap: spacing.lg,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 16,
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
    marginTop: spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  optionSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  optionLabel: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  optionLabelSelected: {
    color: colors.accentDeep,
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
});