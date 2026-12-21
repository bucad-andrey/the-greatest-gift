# Cinematic narration recording sheet

Read one line per file in a warm, conversational voice. The shot title identifies the visual cue. The rehearsal length is a pacing reference. Leave room for breath and let each sentence end naturally.

The narrator can speak while the reader swipes. Each scene cues the next moment once both the animation and its narration finish. The sender line is intentionally universal, so it works for anyone who receives a gift. The standalone cinematic demo uses only Follow the star, The Wise Men, and Glory to God.

Record in the order below. Deliver a lossless master and a mono MP3 for each line. Name the export after the identifier in the table. Preserve punctuation and wording from the [sequence registry](../../src/lib/journey.ts) to keep captions aligned. These recording cues complement the [eight-scene script](../SCRIPT.md), which still supplies the existing player and the shared prayer.

| Moment | Export | Rehearsal | Read aloud |
| --- | --- | --- | --- |
| A Christmas letter | `letter.mp3` | 5.1 s | Merry Christmas! There is a special gift waiting for you. |
| With love | `sender.mp3` | 4.5 s | Someone sent you this gift because you are very special to them. |
| Follow the star | `star.mp3` | 4.2 s | Above Bethlehem, a star shone in the night sky. |
| Bethlehem | `village.mp3` | 4.2 s | In the little town of Bethlehem, the night grew still. |
| The long road | `journey.mp3` | 4.3 s | Mary and Joseph had travelled a long way to reach the town. |
| A humble shelter | `stable.mp3` | 3.1 s | There was no guest room available for them. |
| The newborn King | `birth.mp3` | 5.5 s | Mary gave birth to Jesus, wrapped Him in cloths and laid Him in a manger. |
| The night watch | `fields.mp3` | 4.7 s | In the fields nearby, shepherds kept watch over their sheep. |
| Good news | `angel.mp3` | 6.5 s | An angel told them, Do not be afraid. A Savior has been born to you! |
| Glory to God | `choir.mp3` | 5.8 s | A multitude of angels praised God, singing glory to God in the highest! |
| To the manger | `shepherds.mp3` | 5.2 s | The shepherds hurried to Bethlehem and found the baby just as the angel had said. |
| As time passed | `time.mp3` | 4.8 s | The nights passed, and the star guided visitors from far away. |
| The Wise Men | `caravan.mp3` | 4.3 s | Wise men from the East followed the star in search of the King. |
| Treasures for the King | `gifts.mp3` | 5.0 s | They bowed before Jesus and offered gold, frankincense and myrrh. |
| The greatest gift | `light.mp3` | 2.8 s | God had given the world His Son. |
| Jesus among us | `ministry.mp3` | 4.3 s | Jesus grew up and taught His disciples about the love of God. |
| The separation | `sin.mp3` | 4.4 s | We have all sinned, and our sin separates us from God. |
| Why He came | `reason.mp3` | 3.2 s | Jesus came to bring us back to God. |
| At the Cross | `cross.mp3` | 4.9 s | Jesus died on the Cross, taking the penalty for our sins. |
| The tomb | `burial.mp3` | 3.8 s | He was buried, and a stone sealed the tomb. |
| Roll the stone away | `risen.mp3` | 5.4 s | On the third day, Jesus rose again. The tomb was empty! |
| Eternal life | `life.mp3` | 4.4 s | God offers eternal life to everyone who believes in His Son. |
| Receive the gift | `receive.mp3` | 4.2 s | You can receive this gift by putting your trust in Jesus. |

## Recording and integration checks

- Follow the [audio settings](../SCRIPT.md#day-6-recording--production-guide). Keep rehearsal and recorded exports separate during review.
- Check the standard and personalized routes. The personalized route adds the sender cue before the star. The angel announcement and the heavenly choir use separate clips.
- Test the star, caravan and choir with one swipe each. Try swiping before the last word ends. The next cue should wait for the current line to finish.
- Record the four prayer lines together for `vo-08-prayer.mp3`. Review each line’s timestamps against the finished recording before replacing the shared prayer timing. Verify the highlight and **Read again** on a short screen.
- Check pause, mute, hidden-tab behavior, music ducking, and the position of the chime after the choir reveal. Review the final result on physical iOS and Android devices.
