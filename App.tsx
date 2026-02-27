import { StatusBar } from 'expo-status-bar';
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { db } from './firebaseConfig';

type ShoppingItem = {
  id: string;
  name: string;
};

export default function App() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItem, setNewItem] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const itemsCollection = useMemo(() => collection(db, 'shoppingItems'), []);

  useEffect(() => {
    const itemsQuery = query(itemsCollection, orderBy('name'));

    const unsubscribe = onSnapshot(
      itemsQuery,
      (snapshot) => {
        const loadedItems = snapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          name: String(itemDoc.data().name ?? ''),
        }));

        setItems(loadedItems);
        setLoading(false);
      },
      () => {
        setLoading(false);
        Alert.alert('Error', 'Failed to load items from Firestore.');
      }
    );

    return () => unsubscribe();
  }, [itemsCollection]);

  const addItem = async () => {
    const trimmed = newItem.trim();
    if (!trimmed) {
      return;
    }

    try {
      setSaving(true);
      await addDoc(itemsCollection, { name: trimmed });
      setNewItem('');
    } catch {
      Alert.alert('Error', 'Failed to add item.');
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'shoppingItems', id));
    } catch {
      Alert.alert('Error', 'Failed to delete item.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Firebase Shopping List</Text>

      <View style={styles.row}>
        <TextInput
          style={styles.input}
          value={newItem}
          onChangeText={setNewItem}
          placeholder="Add an item"
          editable={!saving}
          onSubmitEditing={addItem}
          returnKeyType="done"
        />
        <Pressable style={styles.addButton} onPress={addItem} disabled={saving}>
          <Text style={styles.addButtonText}>{saving ? '...' : 'Add'}</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>No items yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.itemRow}>
              <Text style={styles.itemText}>{item.name}</Text>
              <Pressable style={styles.deleteButton} onPress={() => removeItem(item.id)}>
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#246BFD',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyText: {
    marginTop: 20,
    textAlign: 'center',
    color: '#666',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemText: {
    fontSize: 16,
    flexShrink: 1,
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: '#E53935',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
