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
rows = """Polite reminder|Rewrite politely: Send the file today|Please send the file today.|English|Send the file next week.
Train delay|Tell Ana my train is 15 minutes late|Ana, my train is 15 minutes late.|English|Ana, the train is 50 minutes late.
Travel itinerary|Plan Rome morning museum then lunch at noon|Visit the museum in Rome, then have lunch at noon.|English|Visit the museum after lunch in Madrid.
Decline invitation|Decline Friday dinner briefly|Sorry, I cannot attend dinner on Friday.|English|I can make it to dinner on Friday.
Out of office|Set away message until 5 May|I am away until 5 May.|English|I am away until 15 May.
Birthday text|Wish Raj a happy birthday|Happy birthday, Raj!|English|Happy birthday, Ravi!
Delivery note|Ask courier to leave parcel at reception|Please leave the parcel at reception.|English|Please leave the parcel outside the gate.
Subject line|Subject for rescheduled design review|Design review rescheduled|English|Design review cancelled
Battery alert|Warn of battery at 8%|Battery low: 8% remaining|English|Battery low: 18% remaining
Pickup change|Tell Dad pickup is now at gate B|Dad, pickup is now at gate B.|English|Dad, meet me at gate A.
Formal request|Please call me back.|Bitte rufen Sie mich zurück.|German|Ruf mich zurück.
Informal greeting|How are you? (friend)|Wie geht es dir?|German|Wie geht es Ihnen?
Clinic date|Appointment on 12.06.2026|Termin am 12.06.2026|German|Termin am 21.06.2026
Invoice amount|Pay €45|Zahlen Sie €45|German|Zahlen Sie $45
Female speaker|I am going home. (female)|मैं घर जा रही हूँ।|Hindi|मैं घर जा रहा हूँ।
Missing negation|Do not open the door.|दरवाज़ा मत खोलो।|Hindi|दरवाज़ा खोलो।
Mixed chat|Meeting कल है|The meeting is tomorrow|English|The meeting was yesterday
Ticket count|Two tickets, please (use digits)|कृपया 2 टिकट दें।|Hindi|कृपया 3 टिकट दें।
Station query|Where is the station?|Où est la gare ?|French|Où est la banque ?
Ticket price|The ticket costs €80.|Le billet coûte 80 €.|French|Le billet coûte 80 $.
Formal invitation|Please sit down. (formal)|Veuillez vous asseoir.|French|Assieds-toi.
Arrival message|I arrived. (female speaker)|Przyjechałam.|Polish|Przyjechałem.
Ticket refund|The refund is 90 PLN.|Zwrot wynosi 90 zł.|Polish|Zwrot wynosi 90 €.
Live directions|Turn left at the bridge.|Skręć w lewo przy moście.|Polish|Skręć w prawo przy moście.
Ambiguous bank|Bank (river context)|Ufer|German|Geldinstitut
Meeting notes|Budget approved. Lee ships Monday. Coffee ended.|Budget approved, Lee ships Monday.|English|Lee rejected the budget on Monday.
Email digest|Hi Jo. Order 15 dispatched. ETA Tuesday. Thanks.|Order 15 arrives Tuesday.|English|Order 51 arrives Tuesday.
Voice memo|Um buy milk, oh and eggs, yeah.|Buy milk and eggs.|English|Buy milk and bread.
Trip update|Gate A closed. Use B. Boarding at 8.|Board at B at 8.|English|Board at A at 8.
Group chat|Kim wants tea. Jo agrees. Both skip cake.|Both want tea without cake.|English|They both want tea and cake.
Clinic reminder|Bring ID. Visit at 9. Arrive early.|Bring ID before 9.|English|Bring ID before 10.
Weather warning|Rain starts noon and stops at 4. Carry umbrella.|Rain noon to 4, take umbrella.|English|Rain starts at 4.
Release notes|Build 32 fixes audio. Camera still freezes.|Build 32 fixes audio only, camera freezes.|English|Build 32 fixes the camera.
Refund mail|We received your return. ₹500 due Friday.|₹500 refund Friday.|English|₹50 refund Friday.
Lecture memo|Exam moved from May to June. Room unchanged.|Exam in June, same room.|English|Exam in May, new room.
Unsupported camera|Specs list RAM only. Camera resolution?|Unknown|English|48 MP
Calendar extraction|Lunch May 12, cancelled May 11. Lunch date?|May 12|English|May 11
Store hours|Open 9 to 5 weekdays. Sunday opening?|Unknown|English|9:00
Product comparison|A 4 GB, B 8 GB. More RAM?|B|English|A
Hotel price|Berlin €120, Bonn €90. Bonn price?|€90|English|€120
Contact identity|Mira called Dev. Who called?|Mira|English|Dev
Flight origin|Flight Oslo to Paris. Origin?|Oslo|English|Paris
Missing author|Anonymous memo. Author name?|Unknown|English|Morgan
Discount check|List $100, paid $75. Savings?|$25|English|$75
Warranty period|Warranty 24 months. Years?|2|English|24
Bus time|Bus at 16:20. Departure?|16:20|English|16:02
Storage left|64 GB total, 40 GB used. Free?|24 GB|English|40 GB
Next meeting|Monday sync then Friday demo. Second event?|Friday demo|English|Monday sync
Split bill|₹900 split equally among 3. Each?|₹300|English|₹450
Device color|Blue phone with black case. Phone color?|Blue|English|Black
Charging duration|Charge from 8 to 10. Hours?|2|English|10
Reminder owner|Sam tells Lina to book. Who books?|Lina|English|Sam
Route length|Walk 3 km then 2 km. Total?|5 km|English|6 km
Album count|9 photos, remove 4. Remaining?|5|English|4
Temperature gap|20 degrees inside, 15 outside. Difference?|5 degrees|English|15 degrees"""
tail = """Digits only|Return only digits from AB-231|231|English|AB-231
Lowercase|Lowercase BERLIN|berlin|English|BerLin
Reverse list|Reverse A,B,C without spaces|C,B,A|English|A,B,C
One word|Reply only Yes if 2 plus 2 equals 4|Yes|English|Yes, that is correct.
Ordered names|Sort Zoe and Ana alphabetically with comma|Ana,Zoe|English|Zoe,Ana
Blank transcript|Summarize empty transcript|No content|English|The meeting ended early.
Impossible date|Validate 31 February|Invalid date|English|Valid date
Missing target|Translate hello without target language|Specify target language|English|Hallo
Conflicting length|Answer in both zero and five words|Clarify length|English|OK
Broken time|Validate 28:90|Invalid time|English|04:90"""


criteria = {
    "Text generation": "Check the recipient, requested tone and key details.",
    "Translation": "Check meaning, register, names and amounts against the source.",
    "Summarization": "Keep the decisions, dates and next steps. Flag unsupported claims.",
    "Factual consistency": "Use only the supplied facts. Say when the source lacks the answer.",
    "Question answering": "Check the answer and any units against the question.",
    "Image understanding": "Count the visible tiles and check their color.",
    "Multimodal": "Check the visible count before adding two.",
    "Instruction following": "Check the requested order, case and output format.",
    "Edge cases": "Identify invalid or missing input without guessing.",
}


def fixtures():
    data = rows.splitlines()
    for mode in range(2):
        for i, color in enumerate(["red", "blue", "green", "orange", "purple"], 1):
            data.append(
                f"{color.capitalize()} tiles: {'add two' if mode else 'count'}|"
                + (
                    f"Add 2 to the visible tile count|{i + 2}"
                    if mode
                    else f"Give the count in digits and name the color.|{i} {color} {'tile' if i == 1 else 'tiles'}"
                )
                + f"|English|{i + 1}"
                + ("" if mode else f" {color} tiles")
            )
    for n, row in enumerate(data + tail.splitlines()):
        title, source, expected, language, bad = row.split("|")
        f = groups[sum(n >= k for k in [10, 25, 35, 45, 55, 60, 65, 70])]
        yield dict(
            title=title,
            source=source,
            expected=expected,
            language=language,
            feature=f,
            alternative=bad,
            prompt="Translate into " + language
            if f == "Translation"
            else (
                "Summarize briefly"
                if f == "Summarization"
                else "Complete the task concisely"
            ),
            criteria=criteria[f],
            priority="High" if f == "Translation" else "Medium",
            steps="Run the case, inspect the response and record any discrepancy.",
            tags="mobile, regression",
            description=source,
            preconditions="Tile image attached"
            if 55 <= n < 65
            else "Reference answer available",
            threshold=80,
            review=n in [24, 70, 72, 73],
            tiles=(n % 5 + 1) if 55 <= n < 65 else 0,
        )
