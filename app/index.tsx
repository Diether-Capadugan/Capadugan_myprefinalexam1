import { useEffect, useRef, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

interface Card {
  id: number;
  value: number;
  matched: boolean;
  seen: boolean;
}

const CARD_VALUES = [1, 2, 3, 4, 5, 6, 7, 8];
const VALUE_COLORS: Record<number, string> = {
  1: '#EF4444',
  2: '#10B981',
  3: '#F59E0B',
  4: '#8B5CF6',
  5: '#3B82F6',
  6: '#EC4899',
  7: '#0EA5E9',
  8: '#C2410C',
};

function shuffleCards(): Card[] {
  const cards = CARD_VALUES.flatMap((value, index) => [
    { id: index * 2, value, matched: false, seen: false },
    { id: index * 2 + 1, value, matched: false, seen: false },
  ]);

  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return cards;
}

export default function HomeScreen() {
  const [cards, setCards] = useState<Card[]>(() => shuffleCards());
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { width } = useWindowDimensions();
  const cardSize = Math.round(Math.min(Math.max((width - 56 - 14 * 3) / 4, 72), 112));

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const allMatched = cards.every((card) => card.matched);

  const resetGame = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setCards(shuffleCards());
    setFlippedIndices([]);
    setScore(0);
    setMoves(0);
    setIsBusy(false);
  };

  const revealCard = (index: number) => {
    if (isBusy) {
      return;
    }

    const card = cards[index];
    if (card.matched || flippedIndices.includes(index)) {
      return;
    }

    const nextFlipped = [...flippedIndices, index];
    const updatedCards = cards.map((item, idx) =>
      idx === index ? { ...item, seen: true } : item,
    );

    let nextScore = score;
    if (card.seen) {
      nextScore -= 1;
    }

    setCards(updatedCards);
    setScore(nextScore);

    if (nextFlipped.length === 2) {
      setIsBusy(true);
      setFlippedIndices(nextFlipped);
      setMoves((current) => current + 1);

      const [firstIndex, secondIndex] = nextFlipped;
      const firstCard = updatedCards[firstIndex];
      const secondCard = updatedCards[secondIndex];

      timeoutRef.current = setTimeout(() => {
        if (firstCard.value === secondCard.value) {
          const matchedCards = updatedCards.map((item, idx) =>
            idx === firstIndex || idx === secondIndex
              ? { ...item, matched: true }
              : item,
          );
          setCards(matchedCards);
          setScore((current) => current + 20);
        }

        setFlippedIndices([]);
        setIsBusy(false);
      }, 800);
    } else {
      setFlippedIndices(nextFlipped);
    }
  };

  const isCardVisible = (index: number) => cards[index].matched || flippedIndices.includes(index);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <Text style={styles.heading}>Memory Card Game</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>⭐</Text>
            <Text style={styles.statLabel}>Score</Text>
            <Text style={styles.statValue}>{score}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>🕒</Text>
            <Text style={styles.statLabel}>Moves</Text>
            <Text style={styles.statValue}>{moves}</Text>
          </View>
        </View>

        <View style={styles.grid}>
          {cards.map((card, index) => {
            const visible = isCardVisible(index);
            return (
              <Pressable
                key={card.id}
                onPress={() => revealCard(index)}
                disabled={isBusy || card.matched || visible}
                style={({ pressed }) => [
                  styles.card,
                  { width: cardSize, height: cardSize },
                  visible && styles.cardVisible,
                  pressed && !visible && styles.cardPressed,
                ]}>
                <Text
                  style={[
                    styles.cardText,
                    visible ? { color: VALUE_COLORS[card.value] } : styles.cardTextHidden,
                  ]}>
                  {visible ? card.value : ''}
                </Text>
                {!visible ? <View style={styles.cardCover} /> : null}
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.resetButton} onPress={resetGame}>
          <Text style={styles.resetButtonText}>🔄 Restart Game</Text>
        </Pressable>

        {allMatched ? (
          <View style={styles.winPanel}>
            <View style={styles.winContent}>
              <Text style={styles.winIcon}>🎉</Text>
              <View style={styles.winTextGroup}>
                <Text style={styles.winTitle}>Congratulations!</Text>
                <Text style={styles.winSubtitle}>You matched all the cards!</Text>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#050A16',
    paddingTop: 24,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    width: '100%',
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 14,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#111A2B',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  statIcon: {
    fontSize: 22,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: '#111A2C',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#16203B',
  },
  cardVisible: {
    backgroundColor: '#1C2842',
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardCover: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#101723',
  },
  cardText: {
    fontSize: 30,
    fontWeight: '800',
    zIndex: 1,
  },
  cardTextHidden: {
    color: 'transparent',
  },
  winPanel: {
    marginTop: 24,
    backgroundColor: '#172A43',
    borderRadius: 20,
    padding: 22,
    width: '100%',
    alignSelf: 'center',
  },
  winContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  winIcon: {
    fontSize: 28,
  },
  winTextGroup: {
    flex: 1,
  },
  winTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#E2E8F0',
    marginBottom: 4,
  },
  winSubtitle: {
    fontSize: 16,
    color: '#CBD5E1',
  },
  resetButton: {
    backgroundColor: '#2563EB',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    shadowColor: '#2563EB',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
    width: '100%',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
