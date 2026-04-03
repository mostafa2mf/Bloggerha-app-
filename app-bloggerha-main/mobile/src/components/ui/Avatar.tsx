// Avatar component - Dark Premium Theme

import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES } from '@/constants';

interface AvatarProps {
  source?: string | null;
  name?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onPress?: () => void;
  showEdit?: boolean;
}

const getInitials = (name: string | null | undefined): string => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

export const Avatar: React.FC<AvatarProps> = ({
  source,
  name,
  size = 'md',
  onPress,
  showEdit = false,
}) => {
  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return { width: 32, height: 32, borderRadius: 16, fontSize: FONT_SIZES.xs };
      case 'lg':
        return { width: 64, height: 64, borderRadius: 32, fontSize: FONT_SIZES.xl };
      case 'xl':
        return { width: 96, height: 96, borderRadius: 48, fontSize: FONT_SIZES['3xl'] };
      default:
        return { width: 48, height: 48, borderRadius: 24, fontSize: FONT_SIZES.lg };
    }
  };

  const sizeStyle = getSizeStyle();
  const editIconSize = size === 'sm' ? 12 : size === 'xl' ? 24 : 16;

  const content = source ? (
    <Image
      source={{ uri: source }}
      style={[
        styles.image,
        { width: sizeStyle.width, height: sizeStyle.height, borderRadius: sizeStyle.borderRadius },
      ]}
    />
  ) : (
    <View
      style={[
        styles.placeholder,
        { width: sizeStyle.width, height: sizeStyle.height, borderRadius: sizeStyle.borderRadius },
      ]}
    >
      <Text style={[styles.initials, { fontSize: sizeStyle.fontSize }]}>
        {getInitials(name)}
      </Text>
    </View>
  );

  const avatarContent = (
    <View style={styles.container}>
      {content}
      {showEdit && (
        <View style={[styles.editBadge, { width: editIconSize + 8, height: editIconSize + 8 }]}>
          <Ionicons name="camera" size={editIconSize} color={COLORS.background} />
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {avatarContent}
      </TouchableOpacity>
    );
  }

  return avatarContent;
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.primary.DEFAULT,
  },
  placeholder: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: COLORS.primary.DEFAULT,
    fontWeight: '700',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary.DEFAULT,
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
