import { ThemedText as Text } from '../common/ThemedText';
import React from 'react'
import { View } from 'react-native';
import { COLORS, FONTS, SIZES, TYPE_SCALE } from '../../constants/theme'

const Badge = ({ title, color, style, rounded, size, text } : any) => {
    return (
        <View
            style={[{
                paddingHorizontal: 8,
                paddingVertical: 5,
                backgroundColor: color ? color : COLORS.primary,
                height: 20,
                borderRadius: SIZES.radius,
            }, style && {
                ...style,
            }, rounded && {
                borderRadius: 30,
            }, size === "md" && {
                paddingHorizontal: 10,
                paddingVertical: 6,
                height: 26
            }, size === "lg" && {
                paddingHorizontal: 16,
                paddingVertical: 4,
                height: 32
            }]}
        >
            <Text style={[
                {
                    ...FONTS.fontXs,
                    color: COLORS.white
                },
                (color === COLORS.light || color === COLORS.white || text === COLORS.title) && {
                    color: COLORS.title
                },
                size === "md" && {
                    fontSize: TYPE_SCALE.small,
                },
                size === "lg" && {
                    fontSize: TYPE_SCALE.bodyMedium,
                    lineHeight: 20,
                }
            ]}>{title}</Text>
        </View>
    )
}

export default Badge