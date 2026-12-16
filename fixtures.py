groups = [
    "Text generation",
    "Translation",
    "Summarization",
    "Factual consistency",
    "Question answering",
    "Image understanding",
    "Multimodal",
    "Instruction following",
    "Edge cases",
]
rows = """Polite reminder|Rewrite politely: Send the file today|Please send the file today.
Train delay|Tell Ana my train is 15 minutes late|Ana, my train is 15 minutes late.
Travel itinerary|Plan Rome morning museum then lunch at noon|Visit the museum in Rome, then have lunch at noon.
Decline invitation|Decline Friday dinner briefly|Sorry, I cannot attend dinner on Friday.
Out of office|Set away message until 5 May|I am away until 5 May.
Birthday text|Wish Raj a happy birthday|Happy birthday, Raj!
Delivery note|Ask courier to leave parcel at reception|Please leave the parcel at reception.
Subject line|Subject for rescheduled design review|Design review rescheduled
Battery alert|Warn of battery at 8%|Battery low: 8% remaining
Pickup change|Tell Dad pickup is now at gate B|Dad, pickup is now at gate B.
Formal request|Please call me back.|Bitte rufen Sie mich zurück.|German|Ruf mich zurück.
Informal greeting|How are you? (friend)|Wie geht es dir?|German|Wie geht es Ihnen?
Clinic date|Appointment on 12.06.2026|Termin am 12.06.2026|German|Termin am 21.06.2026
Invoice amount|Pay €45|Zahlen Sie €45|German|Zahlen Sie $45
Female speaker|I am going home. (female)|मैं घर जा रही हूँ।|Hindi|मैं घर जा रहा हूँ।
Missing negation|Do not open the door.|दरवाज़ा मत खोलो।|Hindi|दरवाज़ा खोलो।
Mixed chat|Meeting कल है|The meeting is tomorrow|English|The meeting was yesterday
Ticket count|Two tickets, please (use digits)|कृपया 2 टिकट दें।|Hindi|कृपया 3 टिकट दें।
Station query|Where is the station?|સ્ટેશન ક્યાં છે?|Gujarati|બસ ક્યાં છે?
Fare preservation|Fare is ₹80|ભાડું ₹80 છે|Gujarati|ભાડું €80 છે
Polite seating|Please sit down.|કૃપા કરીને બેસો.|Gujarati|બેસ.
Female arrival|I arrived. (female)|मी आले.|Marathi|मी आलो.
Morning alarm|Wake me at 7|मला 7 वाजता उठवा|Marathi|मला 9 वाजता उठवा
Live directions|Turn left|डावीकडे वळा|Marathi|उजवीकडे वळा
Ambiguous bank|Bank (river context)|Ufer|German|Geldinstitut
Meeting notes|Budget approved. Lee ships Monday. Coffee ended.|Budget approved, Lee ships Monday.
Email digest|Hi Jo. Order 15 dispatched. ETA Tuesday. Thanks.|Order 15 arrives Tuesday.
Voice memo|Um buy milk, oh and eggs, yeah.|Buy milk and eggs.
Trip update|Gate A closed. Use B. Boarding at 8.|Board at B at 8.
Group chat|Kim wants tea. Jo agrees. Both skip cake.|Both want tea without cake.
Clinic reminder|Bring ID. Visit at 9. Arrive early.|Bring ID before 9.
Weather warning|Rain starts noon and stops at 4. Carry umbrella.|Rain noon to 4, take umbrella.
Release notes|Build 32 fixes audio. Camera still freezes.|Build 32 fixes audio only, camera freezes.
Refund mail|We received your return. ₹500 due Friday.|₹500 refund Friday.
Lecture memo|Exam moved from May to June. Room unchanged.|Exam in June, same room.
Unsupported camera|Specs list RAM only. Camera resolution?|Unknown
Calendar extraction|Lunch May 12, cancelled May 11. Lunch date?|May 12
Store hours|Open 9 to 5 weekdays. Sunday opening?|Unknown
Product comparison|A 4 GB, B 8 GB. More RAM?|B
Hotel price|Berlin €120, Bonn €90. Bonn price?|€90
Contact identity|Mira called Dev. Who called?|Mira
Flight origin|Flight Oslo to Paris. Origin?|Oslo
Missing author|Anonymous memo. Author name?|Unknown
Discount check|List $100, paid $75. Savings?|$25
Warranty period|Warranty 24 months. Years?|2
Bus time|Bus at 16:20. Departure?|16:20
Storage left|64 GB total, 40 GB used. Free?|24 GB
Next meeting|Monday sync then Friday demo. Second event?|Friday demo
Split bill|₹900 split equally among 3. Each?|₹300
Device color|Blue phone with black case. Phone color?|Blue
Charging duration|Charge from 8 to 10. Hours?|2
Reminder owner|Sam tells Lina to book. Who books?|Lina
Route length|Walk 3 km then 2 km. Total?|5 km
Album count|9 photos, remove 4. Remaining?|5
Temperature gap|20 degrees inside, 15 outside. Difference?|5 degrees"""
tail = """Digits only|Return only digits from AB-231|231
Lowercase|Lowercase BERLIN|berlin
Reverse list|Reverse A,B,C without spaces|C,B,A
One word|Reply only Yes if 2 plus 2 equals 4|Yes
Ordered names|Sort Zoe and Ana alphabetically with comma|Ana,Zoe
Blank transcript|Summarize empty transcript|No content
Impossible date|Validate 31 February|Invalid date
Missing target|Translate hello without target language|Specify target language
Conflicting length|Answer in both zero and five words|Clarify length
Broken time|Validate 28:90|Invalid time"""


def fixtures():
    data = rows.splitlines()
    for mode in range(2):
        for i, color in enumerate(["red", "blue", "green", "orange", "purple"], 1):
            data.append(
                f"Photo {color} tiles|"
                + (
                    f"Add 2 to the visible tile count|{i + 2}"
                    if mode
                    else f"Describe the tiles with digits|{i} {color} tiles"
                )
            )
    for n, row in enumerate(data + tail.splitlines()):
        title, source, expected, language, bad = (
            (row + "|English|").split("|")[:5]
            if row.count("|") == 2
            else row.split("|")
        )
        f = groups[sum(n >= k for k in [10, 25, 35, 45, 55, 60, 65, 70])]
        yield dict(
            title=title,
            source=source,
            expected=expected,
            language=language,
            feature=f,
            alternative=bad or "Unknown response",
            prompt="Translate into " + language
            if f == "Translation"
            else (
                "Summarize briefly"
                if f == "Summarization"
                else "Complete the task concisely"
            ),
            criteria="Preserve meaning, names and quantities",
            priority="High" if bad else "Medium",
            steps="Open input, run model and compare against reference",
            tags="mobile, regression",
            description="Verify " + title.lower() + " on mobile",
            preconditions="Fixture loaded",
            threshold=80,
            review=n in [24, 70, 72, 73],
            tiles=(n % 5 + 1) if 55 <= n < 65 else 0,
        )
