import { ThemedText as Text } from '../../components/common/ThemedText';
import React from 'react'
import { View, SafeAreaView, Image, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { useTheme } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, TYPE_SCALE } from '../../constants/theme';
import { IMAGES } from '../../constants/Images';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../Navigations/RootStackParamList';
import SearchBar from '../../components/SearchBar';
import { useSearch } from '../../api/hooks/useSearch';
import { ProductList, toCardItem } from '../../components/ProductCard/ProductCard';

const SearchCategories = ['All', 'Rings', 'Necklaces', 'Earrings', 'Bracelets'];

type SearchScreenProps = StackScreenProps<RootStackParamList, 'Search'>;

const Search = ({ navigation }: SearchScreenProps) => {
    const theme = useTheme();
    const { colors }: { colors: any } = theme;

    const {
        query, setQuery, products,
        recentSearches, removeRecent, clearRecent,
        loading, loadingMore, hasMore, error, loadMore,
    } = useSearch();

    const showResults = query.trim().length > 0;
    const cardItems = products.map(p => toCardItem({ ...p, ImagePath: p.ImagePath ?? undefined }));

    return (
        <SafeAreaView style={{ backgroundColor: colors.background, flex: 1 }}>
            {!theme.dark && (
                <LinearGradient
                    colors={['#C37B5F', '#F9F5F3']}
                    style={{ width: '100%', height: 230, top: 0, position: 'absolute' }}
                />
            )}
            <View style={[GlobalStyleSheet.container, { flex: 1, paddingBottom: 10 }]}>
                {/* Search Bar */}
                <SearchBar
                    placeholder='Search Best items for You'
                    value={query}
                    onChangeText={setQuery}
                    onBack={() => navigation.goBack()}
                />

                {/* Categories */}
                {!showResults && (
                    <>
                        <View style={{ marginTop: 30, marginBottom: 10 }}>
                            <Text style={{ ...FONTS.fontSemiBold, fontSize: TYPE_SCALE.title, color: colors.title }}>Categories</Text>
                        </View>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                            {SearchCategories.map((cat, index) => (
                                <View
                                    key={index}
                                    style={[{
                                        shadowColor: 'rgba(195, 123, 95, 0.20)',
                                        shadowOffset: { width: 2, height: 10 },
                                        shadowOpacity: .1,
                                        shadowRadius: 5,
                                    }, Platform.OS === 'ios' && {
                                        backgroundColor: 'rgba(255,255,255,0.70)',
                                        borderRadius: 12,
                                    }]}
                                >
                                    <TouchableOpacity
                                        activeOpacity={0.5}
                                        onPress={() => navigation.navigate('Products', { search: cat, title: cat })}
                                        style={{ backgroundColor: colors.card, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10, paddingHorizontal: 25 }}
                                    >
                                        <Text style={{ ...FONTS.fontMedium, fontSize: TYPE_SCALE.small, color: colors.title }}>{cat}</Text>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    </>
                )}

                {/* Recent Searches — show only when no query */}
                {!showResults && recentSearches.length > 0 && (
                    <View style={{ marginTop: 30 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                            <Text style={{ ...FONTS.fontSemiBold, fontSize: TYPE_SCALE.title, color: colors.title }}>Recent Searches</Text>
                            <TouchableOpacity activeOpacity={0.5} onPress={clearRecent}>
                                <Text style={{ ...FONTS.fontMedium, fontSize: TYPE_SCALE.caption, color: colors.title }}>Clear All</Text>
                            </TouchableOpacity>
                        </View>
                        {recentSearches.map((item, index) => (
                            <View key={index} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 5 }}>
                                <TouchableOpacity style={{ flex: 1 }} onPress={() => setQuery(item)}>
                                    <Text style={{ ...FONTS.fontRegular, fontSize: TYPE_SCALE.bodyMedium, color: colors.title }}>{item}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.5} onPress={() => removeRecent(item)}>
                                    <Image
                                        style={{ height: 19, width: 19, resizeMode: 'contain', opacity: 0.5, tintColor: colors.title }}
                                        source={IMAGES.close}
                                    />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}

                {/* Search Results */}
                {showResults && (
                    <>
                        {loading ? (
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <ActivityIndicator size="large" color={COLORS.primary} />
                            </View>
                        ) : error ? (
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ ...FONTS.fontRegular, color: COLORS.danger }}>{error}</Text>
                            </View>
                        ) : products.length === 0 ? (
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ ...FONTS.fontRegular, fontSize: TYPE_SCALE.bodyMedium, color: colors.title }}>No results found for "{query}"</Text>
                            </View>
                        ) : (
                            <ProductList
                                products={cardItems}
                                defaultMode="grid2"
                                onPress={(item) => navigation.navigate('ProductDetails', { tagKey: item.id })}
                                onEndReached={loadMore}
                                loadingMore={loadingMore}
                            />
                        )}
                    </>
                )}
            </View>
        </SafeAreaView>
    );
};

export default Search;
