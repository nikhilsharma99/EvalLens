# Test inventory

The 75 demo cases live in `fixtures.py`. Each case pairs a reference with a deliberately incorrect response. For example, the flight case asks where a trip from Oslo to Paris starts. Replay answers Oslo and Challenge answers Paris.

| Initial IDs | Count | Coverage |
|---|---:|---|
| T-001–010 |10|Messages and itineraries|
| T-011–025 |15|Register, gender, mixed language, ambiguity and numeric drift|
| T-026–035 |10|Meetings, email, voice and chat summaries|
| T-036–045 |10|Grounded claims and missing facts|
| T-046–055 |10|Question answering and arithmetic|
| T-056–060 |5|Original tile images rendered on canvas|
| T-061–065 |5|Count visible tiles and add two|
| T-066–070 |5|Format and order instructions|
| T-071–075 |5|Invalid dates, ambiguity and conflicting constraints|

For T-014 compare the euro reference with a dollar response. The currency guard should fail. For T-015 verify the Hindi speaker's gender manually. For T-025 check whether the river context is preserved. For T-061 a single red tile plus two should yield 3.

T-019 through T-021 cover French vocabulary, currency and formality. T-022 through T-024 cover Polish grammatical gender, złoty amounts and directions. See the [sample test](sample-test.md).
