-- =========================================================================
-- IELTS Master BD - Mock test seed data
-- =========================================================================
-- GENERATED FILE: do not edit by hand. Edit content/tests/*.json, then run
--   npm run check:content
--   npm run build:seed
-- and run this file in the Supabase SQL Editor. Re-running it is safe: rows
-- are matched by id and updated.
--
-- Cambridge Companion answer keys are not seeded. Add them from the admin
-- panel only after checking every answer against the printed book; the app
-- ignores any Cambridge key whose content_json lacks "answerKeyVerified": true.
-- (The old placeholder row c3333333-3333-3333-3333-333333333333 is kept only
-- so that deleting it doesn't cascade-delete student attempts.)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Listening Mock Test 1
-- Source: content/tests/listening-mock-1.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'e5555555-5555-5555-5555-555555555551',
  'Listening Mock Test 1',
  'full_mock',
  'listening',
  false,
  '/audio/listening-mock-1.m4a',
  $_JSON_${
  "sections": [
    {
      "sectionNumber": 1,
      "title": "Part 1: Evening class enrolment",
      "transcript": [
        {
          "speaker": "Narrator",
          "text": "IELTS Listening practice test. In this test, you will hear a number of different recordings, and you will have to answer questions on what you hear. There will be time for you to read the instructions and questions, and you will have a chance to check your work. All the recordings will be played once only. The test is in four parts. Now turn to Part 1."
        },
        {
          "pause": 3
        },
        {
          "speaker": "Narrator",
          "text": "Part 1. You will hear a woman phoning a community centre to ask about an evening class. First, you have some time to look at questions 1 to 6."
        },
        {
          "pause": 30
        },
        {
          "speaker": "Narrator",
          "text": "Now listen carefully and answer questions 1 to 6."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Receptionist",
          "text": "Good afternoon, Riverside Community Centre. How can I help you?"
        },
        {
          "speaker": "Laura",
          "text": "Oh, hello. I'm calling about the evening classes. I picked up your programme last week and I'd like to sign up for one of the photography courses, if there are still places."
        },
        {
          "speaker": "Receptionist",
          "text": "Certainly. I can take your details over the phone and enrol you now. Could I have your name, please?"
        },
        {
          "speaker": "Laura",
          "text": "Yes, it's Laura Kelsey."
        },
        {
          "speaker": "Receptionist",
          "text": "Is that K-E-L-S-E-Y?"
        },
        {
          "speaker": "Laura",
          "text": "That's right."
        },
        {
          "speaker": "Receptionist",
          "text": "And your address?"
        },
        {
          "speaker": "Laura",
          "text": "It's 27 Marlow Road. That's M-A-R-L-O-W. In Westbury."
        },
        {
          "speaker": "Receptionist",
          "text": "27 Marlow Road, Westbury. Lovely. Now, which course were you interested in? This term we've got three: portrait photography, wildlife photography and landscape photography."
        },
        {
          "speaker": "Laura",
          "text": "I was really hoping to do the wildlife one."
        },
        {
          "speaker": "Receptionist",
          "text": "Ah, I'm sorry, that one filled up within a couple of days. It always does. There are still places on the other two, though."
        },
        {
          "speaker": "Laura",
          "text": "Oh, that's a shame. Well, I'm not really interested in taking pictures of people, so I'll go for landscape."
        },
        {
          "speaker": "Receptionist",
          "text": "Good choice. It's one of our most popular courses. Now, the landscape course was on Tuesday evenings last term, but it's moved to Thursdays, because the tutor teaches somewhere else on Tuesdays now."
        },
        {
          "speaker": "Laura",
          "text": "Thursday's fine. When does it start?"
        },
        {
          "speaker": "Receptionist",
          "text": "The first class is on the twelfth of September, and it runs for ten weeks."
        },
        {
          "speaker": "Laura",
          "text": "OK. And how much is it?"
        },
        {
          "speaker": "Receptionist",
          "text": "The full fee is ninety-five pounds. But do you live in the borough?"
        },
        {
          "speaker": "Laura",
          "text": "Yes, I do."
        },
        {
          "speaker": "Receptionist",
          "text": "Then you get ten pounds off, so it'll be eighty-five pounds altogether."
        },
        {
          "speaker": "Laura",
          "text": "That's good. Can I pay now?"
        },
        {
          "speaker": "Receptionist",
          "text": "Yes, I can take a card payment at the end of the call."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Narrator",
          "text": "Before you hear the rest of the conversation, you have some time to look at questions 7 to 10."
        },
        {
          "pause": 30
        },
        {
          "speaker": "Narrator",
          "text": "Now listen and answer questions 7 to 10."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Laura",
          "text": "Is there anything I need to know before the first class?"
        },
        {
          "speaker": "Receptionist",
          "text": "A few things. Classes are usually held in the main hall, but for the first three weeks you'll be in the library, because the hall's being repainted."
        },
        {
          "speaker": "Laura",
          "text": "The library. OK."
        },
        {
          "speaker": "Receptionist",
          "text": "And you'll need your own camera. A phone camera isn't really suitable for this course, I'm afraid. The tutor also asks everyone to bring a tripod for the outdoor sessions. We've got two or three you can borrow, but not enough for the whole group."
        },
        {
          "speaker": "Laura",
          "text": "I've got one somewhere, I think. What about parking? Is there a car park at the centre?"
        },
        {
          "speaker": "Receptionist",
          "text": "There is, and it's free in the evenings. You have to pay until half past five on weekdays... sorry, no, they changed it in the summer. It's free after six now. So if you arrive for the seven o'clock start, you won't have to pay anything."
        },
        {
          "speaker": "Laura",
          "text": "Great."
        },
        {
          "speaker": "Receptionist",
          "text": "And just one last question for our records. How did you hear about the course?"
        },
        {
          "speaker": "Laura",
          "text": "Well, I'd looked at your website a few times, but I couldn't find the photography courses on it. In the end, I saw an advertisement in the local newspaper."
        },
        {
          "speaker": "Receptionist",
          "text": "The Westbury Echo?"
        },
        {
          "speaker": "Laura",
          "text": "Yes, that's the one."
        },
        {
          "speaker": "Receptionist",
          "text": "Thanks. That's useful to know. Right, if you've got your card ready, I'll take the payment now."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Narrator",
          "text": "That is the end of Part 1. You now have half a minute to check your answers to Part 1."
        },
        {
          "pause": 30
        }
      ],
      "questionGroups": [
        {
          "category": "FORM_COMPLETION",
          "wordLimit": {
            "words": 1,
            "number": true
          },
          "layout": {
            "kind": "form",
            "title": "Riverside Community Centre: evening class enrolment",
            "rows": [
              {
                "label": "Name",
                "value": "Laura {{1}}"
              },
              {
                "label": "Address",
                "value": "27 {{2}} Road, Westbury"
              },
              {
                "label": "Course",
                "value": "{{3}} photography"
              },
              {
                "label": "Day",
                "value": "{{4}} evenings"
              },
              {
                "label": "First class",
                "value": "{{5}} September"
              },
              {
                "label": "Fee",
                "value": "£{{6}} (includes discount for local residents)"
              }
            ]
          },
          "questions": [
            {
              "questionNumber": 1,
              "promptText": "",
              "correctAnswers": [
                "Kelsey"
              ],
              "evidence": "Is that K-E-L-S-E-Y?",
              "explanation": "The receptionist spells the surname: K-E-L-S-E-Y. Names that are spelled out must be spelled exactly, with a capital letter or without."
            },
            {
              "questionNumber": 2,
              "promptText": "",
              "correctAnswers": [
                "Marlow"
              ],
              "evidence": "It's 27 Marlow Road. That's M-A-R-L-O-W.",
              "explanation": "Laura spells the street name: M-A-R-L-O-W. The form already gives '27' and 'Road', so write only 'Marlow'."
            },
            {
              "questionNumber": 3,
              "promptText": "",
              "correctAnswers": [
                "landscape"
              ],
              "evidence": "so I'll go for landscape",
              "explanation": "Trap: Laura first asks for 'wildlife', but that course is full. She rejects portrait ('not really interested in taking pictures of people') and chooses landscape."
            },
            {
              "questionNumber": 4,
              "promptText": "",
              "correctAnswers": [
                "Thursday"
              ],
              "evidence": "but it's moved to Thursdays",
              "explanation": "Trap: the course 'was on Tuesday evenings last term', but it has 'moved to Thursdays'. Listen for words like 'but' and 'now' that signal a change. Write 'Thursday': the form already says 'evenings'."
            },
            {
              "questionNumber": 5,
              "promptText": "",
              "correctAnswers": [
                "12",
                "12th",
                "twelfth"
              ],
              "evidence": "The first class is on the twelfth of September",
              "explanation": "'The twelfth of September'. You can write 12 or 12th. Numbers are usually safer to write as digits."
            },
            {
              "questionNumber": 6,
              "promptText": "",
              "correctAnswers": [
                "85",
                "85.00",
                "eighty-five"
              ],
              "evidence": "so it'll be eighty-five pounds altogether",
              "explanation": "Trap: the full fee is ninety-five pounds, but Laura lives in the borough, so she gets ten pounds off: £85. The form says the fee includes the discount."
            }
          ]
        },
        {
          "category": "NOTE_COMPLETION",
          "wordLimit": {
            "words": 1,
            "number": true
          },
          "layout": {
            "kind": "notes",
            "title": "Before the course starts",
            "lines": [
              {
                "text": "Weeks 1–3: the class will meet in the {{7}}"
              },
              {
                "text": "Bring a camera (not a phone) and a {{8}} for outdoor sessions"
              },
              {
                "text": "Car park: no charge after {{9}} pm"
              },
              {
                "text": "Laura found out about the course from the {{10}}"
              }
            ]
          },
          "questions": [
            {
              "questionNumber": 7,
              "promptText": "",
              "correctAnswers": [
                "library"
              ],
              "evidence": "for the first three weeks you'll be in the library",
              "explanation": "Paraphrase: 'Weeks 1–3' = 'for the first three weeks'.\nTrap: the main hall is the usual room, but it is being repainted."
            },
            {
              "questionNumber": 8,
              "promptText": "",
              "correctAnswers": [
                "tripod"
              ],
              "evidence": "The tutor also asks everyone to bring a tripod for the outdoor sessions.",
              "explanation": "The notes already say 'camera (not a phone)'. The extra item for outdoor sessions is a tripod. The centre has a few to lend, but not enough for everyone."
            },
            {
              "questionNumber": 9,
              "promptText": "",
              "correctAnswers": [
                "6",
                "six",
                "6.00",
                "6:00"
              ],
              "evidence": "It's free after six now.",
              "explanation": "Trap: the receptionist first says 'half past five', then corrects herself: 'sorry, no, they changed it … It's free after six now.' 'No charge' = 'free'."
            },
            {
              "questionNumber": 10,
              "promptText": "",
              "correctAnswers": [
                "newspaper"
              ],
              "evidence": "I saw an advertisement in the local newspaper",
              "explanation": "Trap: Laura had looked at the website, but she couldn't find the course there. She found out about it from an advertisement in the local newspaper."
            }
          ]
        }
      ],
      "audioTimestampStart": 0
    },
    {
      "sectionNumber": 2,
      "title": "Part 2: Hillbrook Nature Reserve",
      "transcript": [
        {
          "speaker": "Narrator",
          "text": "Part 2. You will hear a ranger talking to a group of visitors at a nature reserve. First, you have some time to look at questions 11 to 15."
        },
        {
          "pause": 30
        },
        {
          "speaker": "Narrator",
          "text": "Now listen carefully and answer questions 11 to 15."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Ranger",
          "text": "Good morning, everyone, and welcome to Hillbrook Nature Reserve. My name's Kate Ellis, and I'm one of the rangers here. Before you set off, I'd like to tell you a little about the reserve and how to find your way around."
        },
        {
          "speaker": "Ranger",
          "text": "Many people assume that the lake is natural, or that it was made by damming the stream, but in fact it's the result of industry. Until the 1970s, this whole area was a gravel quarry. When the digging stopped, the pits slowly filled with water, and over the years plants and wildlife moved in. So the lake you'll see today is really a flooded quarry."
        },
        {
          "speaker": "Ranger",
          "text": "After the quarry closed, the land was bought by the county council, and for many years the council ran the reserve itself. Since 2005, though, it's been managed by a charity, the Hillbrook Trust, and nearly all of the day-to-day work, from repairing paths to counting birds, is done by volunteers. The farmers whose land borders the reserve have been very supportive, and they let us cross their fields to reach the far end of the stream, but they don't have any role in running it."
        },
        {
          "speaker": "Ranger",
          "text": "Now, a few requests. Dogs are welcome as long as they're kept on a lead, and you're free to cycle on the main paths, though not on the narrow woodland trail. What we do ask is that you don't feed the ducks. I know it's tempting, especially with children, but bread is bad for the birds, and the leftovers pollute the water."
        },
        {
          "speaker": "Ranger",
          "text": "If you're keen on birdwatching, you'll want to visit our bird hide. Most visitors go there in the afternoon, and it can get quite crowded. Some people think the best time is just before we close, when the birds come back to roost, and it's true that you'll see a lot of them then, but the light's usually too poor to see them clearly. If you really want to see the birds at their most active, go there early in the morning, soon after we open."
        },
        {
          "speaker": "Ranger",
          "text": "Finally, on Sundays there's a free guided walk with one of our volunteers. It leaves from the car park at ten o'clock. Numbers are limited to fifteen, so if you'd like to join it, you'll need to put your name on the list at the desk in the visitor centre. I'm afraid we can't take bookings by phone, because the office isn't staffed at weekends."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Narrator",
          "text": "Before you hear the rest of the talk, you have some time to look at questions 16 to 20."
        },
        {
          "pause": 30
        },
        {
          "speaker": "Narrator",
          "text": "Now listen and answer questions 16 to 20."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Ranger",
          "text": "Right, let me show you where everything is. If you look at the map, you'll see we're here in the visitor centre, just inside the entrance from the car park."
        },
        {
          "speaker": "Ranger",
          "text": "If you go out of the front door and take the main path straight ahead, going north, you'll come to the lake. On the way, you'll pass a small pond on your right, which is where school groups go pond-dipping. When you reach the path that runs round the lake, turn left and walk along the western shore, and you'll come to the bird hide. It's tucked away in the reeds right at the edge of the water, so please keep your voices down as you get close."
        },
        {
          "speaker": "Ranger",
          "text": "If you turn right instead when you reach the lake, and follow the path round the eastern shore, you'll find the café. It's right next to the jetty where the rowing boats are kept, so you can sit outside with a coffee and watch them go out."
        },
        {
          "speaker": "Ranger",
          "text": "Families with young children usually head for the adventure playground. For that, you don't go up to the lake at all. Come out of the visitor centre and turn right, onto the path that goes east towards the woodland. You'll pass the toilets on your right almost straight away. Keep going until you're nearly at the trees, and the playground is on the left of the path, just before the woodland begins."
        },
        {
          "speaker": "Ranger",
          "text": "The picnic area is in the opposite direction. Take the path that goes west from the visitor centre, towards the stream, and follow it right to the end. The picnic area is on your right, beside the stream, and there are plenty of tables there."
        },
        {
          "speaker": "Ranger",
          "text": "And finally, don't miss the wildflower meadow. It's on the far side of the lake, at the northern edge of the reserve, so it's the furthest point from here, but in summer it's really worth the walk."
        },
        {
          "speaker": "Ranger",
          "text": "Right. If anyone has any questions, I'll be here at the desk for the next half hour."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Narrator",
          "text": "That is the end of Part 2. You now have half a minute to check your answers to Part 2."
        },
        {
          "pause": 30
        }
      ],
      "questionGroups": [
        {
          "category": "MCQ_SINGLE",
          "questions": [
            {
              "questionNumber": 11,
              "promptText": "The lake at Hillbrook was formed when",
              "options": [
                "A. a dam was built across the stream.",
                "B. a quarry filled with water.",
                "C. a valley flooded after heavy rain."
              ],
              "correctAnswers": [
                "B"
              ],
              "evidence": "So the lake you'll see today is really a flooded quarry.",
              "explanation": "The pits of an old gravel quarry 'slowly filled with water'.\nTrap: A. The ranger mentions damming the stream only as something people wrongly assume."
            },
            {
              "questionNumber": 12,
              "promptText": "Who manages the reserve now?",
              "options": [
                "A. the county council",
                "B. local farmers",
                "C. a charity"
              ],
              "correctAnswers": [
                "C"
              ],
              "evidence": "Since 2005, though, it's been managed by a charity, the Hillbrook Trust",
              "explanation": "The council ran the reserve in the past, but 'since 2005' a charity has managed it. 'Now' in the question points to the present.\nTrap: B. The farmers are supportive, but they 'don't have any role in running it'."
            },
            {
              "questionNumber": 13,
              "promptText": "Visitors are asked not to",
              "options": [
                "A. cycle on the main paths.",
                "B. feed the ducks.",
                "C. bring dogs into the reserve."
              ],
              "correctAnswers": [
                "B"
              ],
              "evidence": "What we do ask is that you don't feed the ducks.",
              "explanation": "Dogs are welcome on a lead, and cycling is allowed on the main paths. The one request is not to feed the ducks, because bread is bad for them."
            },
            {
              "questionNumber": 14,
              "promptText": "According to the ranger, the best time to watch birds from the hide is",
              "options": [
                "A. early in the morning.",
                "B. in the afternoon.",
                "C. just before the reserve closes."
              ],
              "correctAnswers": [
                "A"
              ],
              "evidence": "go there early in the morning, soon after we open",
              "explanation": "Trap: most visitors go in the afternoon, and 'some people think' the best time is before closing, but the ranger says the light is then too poor. She recommends early morning."
            },
            {
              "questionNumber": 15,
              "promptText": "People who want to join the Sunday guided walk should",
              "options": [
                "A. phone the reserve office.",
                "B. arrive at the car park before ten o'clock.",
                "C. add their name to a list in the visitor centre."
              ],
              "correctAnswers": [
                "C"
              ],
              "evidence": "you'll need to put your name on the list at the desk in the visitor centre",
              "explanation": "The walk leaves from the car park at ten, but to join it you must put your name on the list at the visitor centre desk. Phone bookings aren't possible."
            }
          ]
        },
        {
          "category": "MAP_LABELLING",
          "image": {
            "src": "/images/listening-mock-1-map.svg",
            "alt": "Map of Hillbrook Nature Reserve. The car park and entrance are at the bottom. Just inside is the visitor centre. A main path runs north from the visitor centre to the lake, with letter I beside it. Letter B is on the western shore of the lake, C is north of the lake, and D is on the eastern shore beside the jetty. A path runs east from the visitor centre towards the woodland, with G just south of it near the visitor centre and F north of it at the edge of the woodland. E is inside the woodland. A path runs west from the visitor centre to the stream, with H just south of it near the visitor centre and A north of it beside the stream."
          },
          "options": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F",
            "G",
            "H",
            "I"
          ],
          "questions": [
            {
              "questionNumber": 16,
              "promptText": "Bird hide",
              "correctAnswers": [
                "B"
              ],
              "evidence": "turn left and walk along the western shore, and you'll come to the bird hide",
              "explanation": "From the visitor centre, go north to the lake, then turn left (west). The hide is on the western shore, at the water's edge: B.\nTrap: I is the pond on the main path."
            },
            {
              "questionNumber": 17,
              "promptText": "Café",
              "correctAnswers": [
                "D"
              ],
              "evidence": "It's right next to the jetty where the rowing boats are kept",
              "explanation": "Turn right (east) at the lake and follow the eastern shore. The café is next to the jetty: D."
            },
            {
              "questionNumber": 18,
              "promptText": "Adventure playground",
              "correctAnswers": [
                "F"
              ],
              "evidence": "the playground is on the left of the path, just before the woodland begins",
              "explanation": "Go east from the visitor centre. The toilets (G) are on the right almost at once. The playground is further on, on the left (north) of the path, just before the woodland: F.\nTrap: E is inside the woodland."
            },
            {
              "questionNumber": 19,
              "promptText": "Picnic area",
              "correctAnswers": [
                "A"
              ],
              "evidence": "The picnic area is on your right, beside the stream",
              "explanation": "Go west to the end of the path. Walking west, 'on your right' means to the north: A, beside the stream.\nTrap: H is near the visitor centre, not at the end of the path."
            },
            {
              "questionNumber": 20,
              "promptText": "Wildflower meadow",
              "correctAnswers": [
                "C"
              ],
              "evidence": "It's on the far side of the lake, at the northern edge of the reserve",
              "explanation": "'The far side of the lake' from the visitor centre is the north side, at the edge of the reserve: C."
            }
          ]
        }
      ],
      "audioTimestampStart": 337.9
    },
    {
      "sectionNumber": 3,
      "title": "Part 3: A presentation on e-books",
      "transcript": [
        {
          "speaker": "Narrator",
          "text": "Part 3. You will hear two students, Ruth and Jamal, discussing a presentation about how students use e-books. First, you have some time to look at questions 21 to 27."
        },
        {
          "pause": 30
        },
        {
          "speaker": "Narrator",
          "text": "Now listen carefully and answer questions 21 to 27."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Ruth",
          "text": "So, Jamal, now that the survey's closed, shall we go through the results before we plan the presentation?"
        },
        {
          "speaker": "Jamal",
          "text": "Sure. The good news is that we got over two hundred replies, which is more than I expected. And I was really worried the online form would crash with that many people using it, but it worked perfectly."
        },
        {
          "speaker": "Ruth",
          "text": "It did. Though there's one thing that bothers me. We wanted to compare students in different years, but hardly any first-years filled it in. Something like twelve, out of two hundred."
        },
        {
          "speaker": "Jamal",
          "text": "That's true. We can't really say anything about first-years with numbers like that. And there's the problem with question six."
        },
        {
          "speaker": "Ruth",
          "text": "The one about how many e-books people read each month?"
        },
        {
          "speaker": "Jamal",
          "text": "Yes. Judging by the comments, a lot of people thought 'e-book' included journal articles and PDFs that lecturers put online. So some of the numbers are huge, and I don't think we can rely on that question at all."
        },
        {
          "speaker": "Ruth",
          "text": "We should mention that. At least we've got plenty of time for the analysis. Two weeks should be more than enough. And Dr Hassan was happy with the first draft of the questionnaire, apart from its length, so that's something."
        },
        {
          "speaker": "Jamal",
          "text": "Right. So, the structure of the presentation. I had the history of e-books at the start. Do you think we could just make it shorter?"
        },
        {
          "speaker": "Ruth",
          "text": "Honestly, I'd take it out altogether. Everyone in the class knows what an e-book is, and it doesn't connect to our research question."
        },
        {
          "speaker": "Jamal",
          "text": "Fair enough. Let's drop it. What about the section on how we did the survey?"
        },
        {
          "speaker": "Ruth",
          "text": "We need that, because people will want to know how reliable the results are. But it's far too long at the moment. One slide would be enough."
        },
        {
          "speaker": "Jamal",
          "text": "OK, I'll cut it down. Then there's the reading speed data. At the moment it's just a table full of numbers."
        },
        {
          "speaker": "Ruth",
          "text": "Could we turn that into a chart? The difference between screen and paper would be much easier to see as bars."
        },
        {
          "speaker": "Jamal",
          "text": "Good idea. I'll do that. And the part on cost? I've only got one line saying e-books are cheaper."
        },
        {
          "speaker": "Ruth",
          "text": "That needs expanding. It isn't really that simple. The library pays for subscriptions, and some e-books can only be borrowed by a few people at once. We should include the figures the librarian gave us."
        },
        {
          "speaker": "Jamal",
          "text": "OK, more detail there, then. And finally, the quotations from students. I'd put them near the beginning, to get people interested."
        },
        {
          "speaker": "Ruth",
          "text": "Hmm. I was going to suggest we ask Dr Hassan what he thinks, but actually, I think they'd work better as our conclusion. Let's put them at the end, so we finish with students' own voices."
        },
        {
          "speaker": "Jamal",
          "text": "Yes, that's a nice way to finish. Let's do that."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Narrator",
          "text": "Before you hear the rest of the discussion, you have some time to look at questions 28 to 30."
        },
        {
          "pause": 30
        },
        {
          "speaker": "Narrator",
          "text": "Now listen and answer questions 28 to 30."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Ruth",
          "text": "What did you find most surprising in the results?"
        },
        {
          "speaker": "Jamal",
          "text": "Well, everyone expected students to prefer print for long texts, and they did, so that wasn't a surprise. What did surprise me was that the mature students, the ones over twenty-five, used e-books the most. I'd assumed it would be the youngest students."
        },
        {
          "speaker": "Ruth",
          "text": "Me too. And did you see the comments about revision? Most people said they still use printed textbooks when they revise."
        },
        {
          "speaker": "Jamal",
          "text": "Is that because screens make their eyes tired?"
        },
        {
          "speaker": "Ruth",
          "text": "A few people did say that. And a couple mentioned that they could sell the books afterwards. But the main reason was memory. They said they could remember where something was on a page, like halfway down on the left, and that helped them recall it in the exam."
        },
        {
          "speaker": "Jamal",
          "text": "That's interesting. We should definitely include that. So, what's next? Should we send the survey out again to first-years, to get more replies?"
        },
        {
          "speaker": "Ruth",
          "text": "There isn't really time for that. And we can practise the presentation together next week, once it's written. I think the first thing we need to do is see the librarian again. If we're going to say more about cost, we need the latest subscription figures."
        },
        {
          "speaker": "Jamal",
          "text": "OK. I'll email her this afternoon and arrange a meeting."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Narrator",
          "text": "That is the end of Part 3. You now have half a minute to check your answers to Part 3."
        },
        {
          "pause": 30
        }
      ],
      "questionGroups": [
        {
          "category": "MCQ_MULTIPLE",
          "prompt": "Which TWO problems with their survey do the students mention?",
          "options": [
            "A. Some people misunderstood one of the questions.",
            "B. There is not enough time to analyse the results.",
            "C. Very few first-year students replied.",
            "D. The online form stopped working.",
            "E. Their tutor rejected the first version."
          ],
          "questions": [
            {
              "questionNumber": 21,
              "promptText": "",
              "correctAnswers": [
                "A",
                "C"
              ],
              "evidence": "hardly any first-years filled it in",
              "explanation": "C: 'very few first-year students replied' = 'hardly any first-years filled it in'.\nA: people thought 'e-book' included articles and PDFs, so question six can't be relied on.\nB, D and E are mentioned only to be rejected: two weeks is 'more than enough', the form 'worked perfectly', and the tutor was 'happy with the first draft'."
            },
            {
              "questionNumber": 22,
              "promptText": "",
              "correctAnswers": [
                "A",
                "C"
              ],
              "evidence": "a lot of people thought 'e-book' included journal articles and PDFs",
              "explanation": "C: 'very few first-year students replied' = 'hardly any first-years filled it in'.\nA: people thought 'e-book' included articles and PDFs, so question six can't be relied on.\nB, D and E are mentioned only to be rejected: two weeks is 'more than enough', the form 'worked perfectly', and the tutor was 'happy with the first draft'."
            }
          ]
        },
        {
          "category": "MATCHING_FEATURES",
          "title": "Decisions",
          "instructions": "What do the students decide to do with each part of their presentation?\nChoose **FIVE** answers from the box and write the correct letter, **A–G**, next to Questions 23–27.",
          "options": [
            "A. make it shorter",
            "B. add more detail",
            "C. show it as a chart",
            "D. move it to the end",
            "E. remove it",
            "F. ask their tutor about it",
            "G. use it as the introduction"
          ],
          "questions": [
            {
              "questionNumber": 23,
              "promptText": "the history of e-books",
              "correctAnswers": [
                "E"
              ],
              "evidence": "Honestly, I'd take it out altogether.",
              "explanation": "Jamal suggests making it shorter, but Ruth would 'take it out altogether', and Jamal agrees: 'Let's drop it.'\nTrap: A (make it shorter) is the first idea, not the decision."
            },
            {
              "questionNumber": 24,
              "promptText": "how the survey was done",
              "correctAnswers": [
                "A"
              ],
              "evidence": "But it's far too long at the moment. One slide would be enough.",
              "explanation": "They keep this section, but it is 'far too long'. Jamal: 'I'll cut it down.' Cut down = make shorter."
            },
            {
              "questionNumber": 25,
              "promptText": "the reading speed data",
              "correctAnswers": [
                "C"
              ],
              "evidence": "Could we turn that into a chart?",
              "explanation": "The table of numbers will become a chart, so the difference between screen and paper is easier to see."
            },
            {
              "questionNumber": 26,
              "promptText": "the cost of e-books",
              "correctAnswers": [
                "B"
              ],
              "evidence": "That needs expanding.",
              "explanation": "'Needs expanding' and 'more detail there' = add more detail: subscription costs and the librarian's figures."
            },
            {
              "questionNumber": 27,
              "promptText": "the students' comments",
              "correctAnswers": [
                "D"
              ],
              "evidence": "Let's put them at the end, so we finish with students' own voices.",
              "explanation": "Trap: Jamal wants them near the beginning (G), and Ruth almost suggests asking Dr Hassan (F), but they decide to put them at the end."
            }
          ]
        },
        {
          "category": "MCQ_SINGLE",
          "questions": [
            {
              "questionNumber": 28,
              "promptText": "What surprised Jamal about the survey results?",
              "options": [
                "A. Students preferred printed books for long texts.",
                "B. Older students used e-books more than younger ones.",
                "C. First-year students rarely used the library."
              ],
              "correctAnswers": [
                "B"
              ],
              "evidence": "the mature students, the ones over twenty-five, used e-books the most",
              "explanation": "'Older students' = 'the mature students, the ones over twenty-five'.\nTrap: A. Everyone expected that result, so it 'wasn't a surprise'."
            },
            {
              "questionNumber": 29,
              "promptText": "According to Ruth, most students use printed textbooks for revision because",
              "options": [
                "A. they can remember where information appears on the page.",
                "B. they can sell the books when they have finished.",
                "C. reading on a screen makes their eyes tired."
              ],
              "correctAnswers": [
                "A"
              ],
              "evidence": "They said they could remember where something was on a page",
              "explanation": "Eye strain (C) and selling books (B) were each mentioned by only a few people. 'The main reason was memory': remembering where something was on the page."
            },
            {
              "questionNumber": 30,
              "promptText": "What will the students do first?",
              "options": [
                "A. meet the librarian",
                "B. send the survey to more first-years",
                "C. practise the presentation"
              ],
              "correctAnswers": [
                "A"
              ],
              "evidence": "I think the first thing we need to do is see the librarian again.",
              "explanation": "There isn't time to resend the survey (B), and they will practise next week, after the presentation is written (C). 'The first thing' is to see the librarian, and Jamal will arrange a meeting."
            }
          ]
        }
      ],
      "audioTimestampStart": 682.2
    },
    {
      "sectionNumber": 4,
      "title": "Part 4: How honeybees communicate",
      "transcript": [
        {
          "speaker": "Narrator",
          "text": "Part 4. You will hear a lecture about how honeybees communicate. You now have some time to look at questions 31 to 40."
        },
        {
          "pause": 45
        },
        {
          "speaker": "Narrator",
          "text": "Now listen carefully and answer questions 31 to 40."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Lecturer",
          "text": "Good morning. In today's lecture on animal behaviour, I'm going to look at one of the most remarkable communication systems in nature: the dance language of the honeybee."
        },
        {
          "speaker": "Lecturer",
          "text": "Most of what we know about it goes back to the Austrian scientist Karl von Frisch, who spent decades studying bees and who shared a Nobel Prize for his work in 1973. Von Frisch noticed that when a forager bee found a good source of food, other bees from the same hive soon arrived at it, even when he moved the food a long way from the hive. Somehow, the forager was telling her sisters where to go."
        },
        {
          "speaker": "Lecturer",
          "text": "The answer, he discovered, lay in what's now called the waggle dance. When the forager returns to the hive, she performs this dance on the vertical surface of the honeycomb. It's worth remembering that it's completely dark inside a hive, so this isn't a visual display in the way we might imagine. The dance has a repeated pattern: the bee runs forward in a straight line, waggling her body from side to side, then circles back to the start and does it again."
        },
        {
          "speaker": "Lecturer",
          "text": "The angle of that straight waggle run is the key to direction. Bees use the sun as their reference point. If the food lies in the same direction as the sun, the bee waggles straight up the comb. If it's, say, forty degrees to the right of the sun, she waggles forty degrees to the right of vertical. In other words, the bees translate an angle to the sun outside into an angle to gravity inside the hive. And because the sun moves across the sky, the dancers gradually adjust the angle as the day goes on."
        },
        {
          "speaker": "Lecturer",
          "text": "The second piece of information is distance, and this is shown by how long each waggle run lasts. The longer the run, the further away the food. As a rough guide, a run lasting about one second indicates food somewhere around a kilometre away, though the exact relationship varies between colonies."
        },
        {
          "speaker": "Lecturer",
          "text": "So how do the other bees follow a dance they can't see? They crowd around the dancer and pick up the vibrations she produces through the comb and the air, and they keep in contact with her using their antennae. The dancer also carries the scent of the flowers she has visited, which gives the followers a further clue about what to look for when they arrive."
        },
        {
          "speaker": "Lecturer",
          "text": "What about food that's very close to the hive? Von Frisch described a different movement for this, which he called the round dance, where the bee simply circles without giving clear directions. Today, though, most researchers see this as just a waggle dance with extremely short runs, rather than a separate signal."
        },
        {
          "speaker": "Lecturer",
          "text": "Now, the dance isn't only used to find food. One of the most interesting discoveries of recent decades concerns what happens when a colony needs a new home. In late spring, a large colony often divides, and the old queen leaves with thousands of workers, forming a swarm. The swarm usually settles on a branch while a few hundred scout bees search for a suitable place to live, such as a hollow tree."
        },
        {
          "speaker": "Lecturer",
          "text": "The American biologist Thomas Seeley spent years studying how these scouts make their choice. He found that they inspect each possible site very carefully. A scout will actually walk around inside a cavity, and in this way she can judge its volume. Bees seem to prefer a space of around forty litres, big enough to store honey for the winter. They also favour sites with a small entrance, which is easier to defend and keeps the nest warm."
        },
        {
          "speaker": "Lecturer",
          "text": "When a scout finds a good site, she returns to the swarm and dances for it, and other scouts go to inspect it. The better the site, the longer and more enthusiastically she dances, so the best sites attract more and more support. The swarm doesn't wait for every scout to agree, however. Once enough scouts are present at one site at the same time, the bees take that as the decision, and the whole swarm flies off to its new home."
        },
        {
          "speaker": "Lecturer",
          "text": "This kind of decision-making has attracted interest well beyond biology. Researchers in computing, for example, have used the bees' method as a model for sharing work between computer servers, so that busy machines can pass tasks on to ones that are less busy. And that brings me to a broader question, which is what other animals' communication can teach us..."
        },
        {
          "pause": 2
        },
        {
          "speaker": "Narrator",
          "text": "That is the end of the Listening test. You now have two minutes to check your answers."
        }
      ],
      "questionGroups": [
        {
          "category": "NOTE_COMPLETION",
          "wordLimit": {
            "words": 1
          },
          "layout": {
            "kind": "notes",
            "title": "How honeybees communicate",
            "lines": [
              {
                "text": "The waggle dance",
                "heading": true
              },
              {
                "text": "performed on the {{31}} surface of the comb, in darkness",
                "indent": 1
              },
              {
                "text": "direction of food is shown in relation to the {{32}}",
                "indent": 1
              },
              {
                "text": "the dancer changes the angle over the day",
                "indent": 2
              },
              {
                "text": "the time each waggle run lasts shows the {{33}} to the food",
                "indent": 1
              },
              {
                "text": "other bees follow the dance by sensing {{34}}",
                "indent": 1
              },
              {
                "text": "the dancer's body also has the {{35}} of the flowers",
                "indent": 1
              },
              {
                "text": "for food close to the hive: once seen as a separate '{{36}} dance'",
                "indent": 1
              },
              {
                "text": "Choosing a new home",
                "heading": true
              },
              {
                "text": "part of a colony leaves the hive as a {{37}}",
                "indent": 1
              },
              {
                "text": "scouts walk around inside a possible site to judge its {{38}}",
                "indent": 1
              },
              {
                "text": "bees prefer sites with a small {{39}}",
                "indent": 1
              },
              {
                "text": "the method has been used to share work between computer {{40}}",
                "indent": 1
              }
            ]
          },
          "questions": [
            {
              "questionNumber": 31,
              "promptText": "",
              "correctAnswers": [
                "vertical"
              ],
              "evidence": "she performs this dance on the vertical surface of the honeycomb",
              "explanation": "The forager dances 'on the vertical surface of the honeycomb'. The darkness explains why the followers can't simply watch."
            },
            {
              "questionNumber": 32,
              "promptText": "",
              "correctAnswers": [
                "sun"
              ],
              "evidence": "Bees use the sun as their reference point.",
              "explanation": "'In relation to' = 'reference point'. The angle of the run equals the angle between the food and the sun.\nTrap: gravity is also mentioned, but it is what the angle is shown against inside the hive. The direction outside is relative to the sun."
            },
            {
              "questionNumber": 33,
              "promptText": "",
              "correctAnswers": [
                "distance"
              ],
              "evidence": "The second piece of information is distance, and this is shown by how long each waggle run lasts.",
              "explanation": "'The time each waggle run lasts' = 'how long each waggle run lasts'. That shows distance: about one second for roughly a kilometre."
            },
            {
              "questionNumber": 34,
              "promptText": "",
              "correctAnswers": [
                "vibrations",
                "vibration"
              ],
              "evidence": "pick up the vibrations she produces through the comb and the air",
              "explanation": "'Sensing' = 'pick up'. Followers can't see the dance in the dark, so they detect its vibrations. They also touch the dancer with their antennae, but 'antennae' does not fit 'by sensing …'."
            },
            {
              "questionNumber": 35,
              "promptText": "",
              "correctAnswers": [
                "scent"
              ],
              "evidence": "The dancer also carries the scent of the flowers she has visited",
              "explanation": "'The dancer's body also has' = 'the dancer also carries'. Only the word you hear counts: 'scent'."
            },
            {
              "questionNumber": 36,
              "promptText": "",
              "correctAnswers": [
                "round"
              ],
              "evidence": "which he called the round dance",
              "explanation": "Von Frisch called it the 'round dance'. Today most researchers see it as a waggle dance with very short runs, which is why the notes say 'once seen as a separate' dance."
            },
            {
              "questionNumber": 37,
              "promptText": "",
              "correctAnswers": [
                "swarm"
              ],
              "evidence": "the old queen leaves with thousands of workers, forming a swarm",
              "explanation": "'Part of a colony leaves' = 'a large colony often divides, and the old queen leaves with thousands of workers, forming a swarm'."
            },
            {
              "questionNumber": 38,
              "promptText": "",
              "correctAnswers": [
                "volume"
              ],
              "evidence": "and in this way she can judge its volume",
              "explanation": "Scouts walk around inside a cavity to 'judge its volume'. Bees prefer about forty litres.\nTrap: 'entrance' is the next answer, not this one."
            },
            {
              "questionNumber": 39,
              "promptText": "",
              "correctAnswers": [
                "entrance"
              ],
              "evidence": "They also favour sites with a small entrance",
              "explanation": "'Prefer' = 'favour'. A small entrance is easier to defend and keeps the nest warm."
            },
            {
              "questionNumber": 40,
              "promptText": "",
              "correctAnswers": [
                "servers"
              ],
              "evidence": "as a model for sharing work between computer servers",
              "explanation": "'Share work between computer …' = 'sharing work between computer servers', so busy machines can pass tasks to less busy ones."
            }
          ]
        }
      ],
      "audioTimestampStart": 1064.9
    }
  ]
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Reading Mock Test 1
-- Source: content/tests/reading-mock-1.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'a1111111-1111-1111-1111-111111111112',
  'Academic Reading Mock Test 1',
  'full_mock',
  'reading',
  false,
  NULL,
  $_JSON_${
  "readingVariant": "academic",
  "sections": [
    {
      "sectionNumber": 1,
      "title": "The development of the bicycle",
      "passageHtml": "<p>In June 1817, a German inventor named Karl von Drais set off from the city of Mannheim on a machine of his own design. It had two wooden wheels, one behind the other, a padded seat and a bar for steering, but no pedals: the rider sat astride the frame and pushed against the ground with his feet, rather like a child on a modern balance bike. Drais covered about 13 kilometres in roughly an hour, a speed that compared well with that of the horse-drawn mail coaches of the time. He called his invention the Laufmaschine, or 'running machine'. Some historians have suggested that he was looking for a substitute for the horse after the disastrous harvests of 1816, when many animals died because there was too little grain to feed them, although there is no firm evidence that this was what he had in mind.</p><p>The running machine was briefly fashionable. Copies were soon being built in France and Britain, where they were known as 'draisines' or 'hobby horses', and wealthy young men raced them in parks. But the craze faded within a few years. The machines were heavy and tiring to push uphill, and in several cities riders were banned from using the pavements, which were often the only smooth surfaces available.</p><p>Pedals finally appeared in the 1860s, when makers in Paris began attaching cranks directly to the front wheel. Exactly who deserves the credit is still disputed: a Paris blacksmith called Pierre Michaux and a young mechanic called Pierre Lallement have both been named as the inventor. Their 'velocipedes' could be ridden without the rider's feet ever touching the ground, but they had wooden wheels and iron tyres, and on the cobbled streets of the day the ride was so uncomfortable that the English nicknamed them 'boneshakers'.</p><p>Because the pedals turned the front wheel directly, each turn of the pedals moved the machine forward by exactly one turn of that wheel. Makers soon realised that a bigger front wheel would carry the rider further with each stroke, and during the 1870s the wheel grew until some were around one and a half metres high. These high-wheelers, known later, after two British coins of very different sizes, as 'penny-farthings', were fast and surprisingly light, thanks to wheels with thin wire spokes and solid rubber tyres. They were also dangerous. The rider sat almost directly above the front wheel, so a stone in the road or a sudden stop could throw him forwards over the handlebars, an accident so common that it had its own name: 'taking a header'. Riding one was largely a sport for young men with money and nerve.</p><p>The machine that ended the high-wheeler's reign was built in Coventry, England. In 1885 John Kemp Starley produced the Rover, which had wheels of similar size and a chain that transferred power from the pedals to the rear wheel. Gearing, rather than a giant wheel, now determined how far the bicycle travelled with each turn of the pedals, and the rider sat low enough to put both feet on the ground. It was marketed as the 'safety bicycle'. Three years later, a Scottish vet living in Belfast, John Boyd Dunlop, fitted air-filled rubber tubes to the wheels of his son's tricycle to give a smoother ride. An earlier patent for a pneumatic tyre, granted to Robert William Thomson in the 1840s, had been largely forgotten, and Dunlop's version quickly became standard on bicycles.</p><p>Together, the safety bicycle and the pneumatic tyre produced a boom in the 1890s. Prices fell as factories adopted mass-production methods, and for the first time large numbers of working people could afford a machine that let them travel several times faster than they could walk. Cyclists formed clubs, and in the United States they led a campaign for better roads, which, ironically, later benefited the motor car. The bicycle changed women's lives too. Long skirts were impractical for cycling, so many women adopted looser 'rational dress', and the freedom to travel unaccompanied became, for some, a political statement. In 1896 the American campaigner for women's rights Susan B. Anthony told a newspaper that the bicycle had 'done more to emancipate women than anything else in the world'.</p><p>Most of the technical problems of cycling had been solved by 1900. The diamond-shaped frame, the chain drive and the pneumatic tyre all appear, in essentially the same form, on most bicycles sold today. Even the earliest form of the machine has returned: the pedal-less balance bikes on which many young children now learn to ride work on exactly the principle that Drais demonstrated two centuries ago.</p>",
      "questionGroups": [
        {
          "category": "TABLE_COMPLETION",
          "wordLimit": {
            "words": 1
          },
          "layout": {
            "kind": "table",
            "title": "Early bicycles",
            "columns": [
              "Machine",
              "Date",
              "Design",
              "Problems"
            ],
            "rows": [
              [
                "Running machine",
                "1817",
                "no pedals: the rider moved it by pushing with his {{1}}",
                "heavy; riders not allowed on the {{2}} in some cities"
              ],
              [
                "Velocipede",
                "1860s",
                "pedals fixed to the {{3}} wheel",
                "uncomfortable because of iron tyres"
              ],
              [
                "High-wheeler",
                "1870s",
                "light wheels with thin wire {{4}}",
                "rider could be thrown over the {{5}}"
              ],
              [
                "Safety bicycle",
                "1885",
                "wheels of similar size; a {{6}} drives the back wheel",
                "—"
              ]
            ]
          },
          "questions": [
            {
              "questionNumber": 1,
              "promptText": "",
              "correctAnswers": [
                "feet"
              ],
              "evidence": "pushed against the ground with his feet",
              "explanation": "Paraphrase: 'no pedals' and 'moved it by pushing' = the rider 'pushed against the ground'.\nOnly one word is allowed, so write 'feet', not 'his feet'."
            },
            {
              "questionNumber": 2,
              "promptText": "",
              "correctAnswers": [
                "pavements"
              ],
              "evidence": "in several cities riders were banned from using the pavements",
              "explanation": "Paraphrase: 'not allowed on' = 'banned from using'; 'in some cities' = 'in several cities'.\nTrap: 'parks' is where wealthy young men raced the machines, not where riders were banned."
            },
            {
              "questionNumber": 3,
              "promptText": "",
              "correctAnswers": [
                "front"
              ],
              "evidence": "attaching cranks directly to the front wheel",
              "explanation": "Paraphrase: 'pedals fixed to' = 'attaching cranks directly to'. The pedals turned the front wheel, which is also why the next machine, the high-wheeler, had such a large front wheel."
            },
            {
              "questionNumber": 4,
              "promptText": "",
              "correctAnswers": [
                "spokes"
              ],
              "evidence": "thanks to wheels with thin wire spokes and solid rubber tyres",
              "explanation": "Paraphrase: 'light' = 'surprisingly light, thanks to wheels with thin wire spokes'.\nTrap: 'tyres' is also in the sentence, but the table already says 'wire', and the tyres were 'solid rubber', not wire."
            },
            {
              "questionNumber": 5,
              "promptText": "",
              "correctAnswers": [
                "handlebars"
              ],
              "evidence": "could throw him forwards over the handlebars",
              "explanation": "Paraphrase: 'rider could be thrown over the …' = 'a sudden stop could throw him forwards over the handlebars'. The accident was called 'taking a header'."
            },
            {
              "questionNumber": 6,
              "promptText": "",
              "correctAnswers": [
                "chain"
              ],
              "evidence": "a chain that transferred power from the pedals to the rear wheel",
              "explanation": "Paraphrase: 'drives the back wheel' = 'transferred power from the pedals to the rear wheel'.\nTrap: 'gearing' decided how far the bicycle travelled with each turn, but the part that drives the wheel is the chain."
            }
          ]
        },
        {
          "category": "TFNG",
          "questions": [
            {
              "questionNumber": 7,
              "promptText": "There is clear evidence that Drais designed his machine because horses were in short supply.",
              "correctAnswers": [
                "FALSE"
              ],
              "evidence": "although there is no firm evidence that this was what he had in mind",
              "explanation": "The passage says some historians have 'suggested' a link with the shortage of horses after the 1816 harvests, but 'there is no firm evidence' for it. 'Clear evidence' contradicts 'no firm evidence', so the answer is FALSE, not NOT GIVEN."
            },
            {
              "questionNumber": 8,
              "promptText": "The fashion for running machines lasted only a short time.",
              "correctAnswers": [
                "TRUE"
              ],
              "evidence": "But the craze faded within a few years.",
              "explanation": "Paraphrase: 'fashion' = 'craze'; 'lasted only a short time' = 'faded within a few years'. The paragraph also opens by calling the machine 'briefly fashionable'."
            },
            {
              "questionNumber": 9,
              "promptText": "Pierre Michaux produced more velocipedes than any other manufacturer in Paris.",
              "correctAnswers": [
                "NOT GIVEN"
              ],
              "evidence": "a Paris blacksmith called Pierre Michaux and a young mechanic called Pierre Lallement have both been named as the inventor",
              "explanation": "Michaux is mentioned only as one of two possible inventors of the pedal. The passage says nothing about how many velocipedes he or anyone else made, so there is no information to agree or disagree with."
            },
            {
              "questionNumber": 10,
              "promptText": "On a high-wheeler, a larger front wheel meant the machine went further with each turn of the pedals.",
              "correctAnswers": [
                "TRUE"
              ],
              "evidence": "Makers soon realised that a bigger front wheel would carry the rider further with each stroke",
              "explanation": "Paraphrase: 'a larger front wheel' = 'a bigger front wheel'; 'each turn of the pedals' = 'each stroke'. The sentence before explains why: each turn of the pedals turned the front wheel exactly once."
            },
            {
              "questionNumber": 11,
              "promptText": "The name 'penny-farthing' was in use when high-wheelers were first made.",
              "correctAnswers": [
                "FALSE"
              ],
              "evidence": "known later, after two British coins of very different sizes, as 'penny-farthings'",
              "explanation": "The machines were only 'known later' as penny-farthings, so the name was not used when they first appeared. The statement contradicts the passage."
            },
            {
              "questionNumber": 12,
              "promptText": "Dunlop was the first person to receive a patent for an air-filled tyre.",
              "correctAnswers": [
                "FALSE"
              ],
              "evidence": "An earlier patent for a pneumatic tyre, granted to Robert William Thomson in the 1840s, had been largely forgotten",
              "explanation": "Paraphrase: 'air-filled tyre' = 'pneumatic tyre'. Thomson received a patent 'earlier', in the 1840s, so Dunlop was not the first.\nTrap: Dunlop's tyre became the standard one, but that is not the same as being first."
            },
            {
              "questionNumber": 13,
              "promptText": "Susan B. Anthony regularly rode a bicycle herself.",
              "correctAnswers": [
                "NOT GIVEN"
              ],
              "evidence": "Susan B. Anthony told a newspaper that the bicycle had 'done more to emancipate women than anything else in the world'",
              "explanation": "The passage reports only what Anthony said about the bicycle's effect on women. It does not say whether she rode one, so this cannot be checked. Don't use your own knowledge or assumptions."
            }
          ]
        }
      ]
    },
    {
      "sectionNumber": 2,
      "title": "Why cities run hot",
      "passageHtml": "<p><strong>A</strong> On summer evenings, people travelling out of a large city towards the suburbs often notice that the air becomes cooler as they go. The effect is not imagined. As early as the 1810s, Luke Howard, a London chemist with a passion for the weather who is better remembered today for giving clouds the names still used by meteorologists, compared the temperatures he recorded outside the city with readings taken in central London. He found that the centre was consistently warmer, and that the difference was greatest at night. Today the phenomenon is known as the urban heat island, and it has since been measured in cities on every inhabited continent.</p><p><strong>B</strong> The main cause lies in the materials from which cities are built. Asphalt, concrete, brick and dark roofing absorb a large proportion of the sunlight that falls on them and store that energy as heat. A field or a forest reflects rather more sunlight, but the more important difference is that plants release water vapour through their leaves, and the evaporation of this water cools the air around them, in much the same way that sweating cools the human body. In a city centre, where most of the ground is sealed under hard surfaces, far less moisture is available, so far less of this natural cooling can take place.</p><p><strong>C</strong> The heat absorbed during the day is released slowly after sunset, which is why the gap between city and countryside tends to be widest at night. The form of the city also plays a part. In narrow streets lined with tall buildings, much of the heat given off by the road and the lower walls is absorbed by the buildings opposite instead of escaping to the open sky. The buildings also slow the wind that might otherwise carry the warm air away. Climate scientists sometimes describe such streets as 'urban canyons'.</p><p><strong>D</strong> Cities generate heat of their own as well. Vehicle engines, factories and the air-conditioning units that keep offices and homes comfortable all release waste heat into the streets. This sets up an unfortunate cycle. As temperatures rise, so does the demand for air conditioning, and the hot air pumped out of buildings adds further to the warming outside. Where the extra electricity comes from power stations that burn coal or gas, the cycle also adds to the greenhouse gases that are making heatwaves more frequent in the first place.</p><p><strong>E</strong> The consequences for health can be serious. When temperatures stay high overnight, the body has no chance to recover from the heat of the day, and elderly people, young children and those with heart or lung conditions are particularly at risk. During the European heatwave of 2003, which is estimated to have caused more than 70,000 deaths across the continent, the death rate rose especially sharply in Paris, where temperatures barely fell at night. Nor is the burden shared equally within a city. A 2020 study of 108 urban areas in the United States found that neighbourhoods which had been marked as poor investment risks by a government agency in the 1930s now had surface temperatures that were, on average, around 2.6°C higher than those of other districts, largely because they had fewer trees and more paved ground.</p><p><strong>F</strong> Because the causes are well understood, so are many of the remedies. One of the simplest is to change the colour of the city. Roofs coated with white or reflective materials, known as 'cool roofs', can stay many degrees cooler than dark ones in strong sunshine, which reduces the amount of heat passed into the rooms below. Some cities have also tried lighter-coloured road surfaces, although critics point out that reflected sunlight can make streets uncomfortably bright for pedestrians and may warm the walls of nearby buildings. Green roofs, covered with grasses or other low-growing plants, take a different approach: they shade the building and cool the air through evaporation, and they also hold rainwater that would otherwise pour straight into the drains.</p><p><strong>G</strong> Trees, however, are widely considered the most valuable single measure, since they provide both shade and evaporative cooling. In Medellín, Colombia, the city authorities created a network of around 30 'green corridors' along roads and streams from 2016 onwards, planting thousands of trees and smaller plants. Officials reported that temperatures in some of the corridors fell by about two degrees, and the scheme won an international award in 2019. But trees take years to grow, and they need space, water and regular care. For this reason, planners increasingly argue that no single solution will be enough. The cities that cope best with rising temperatures are likely to be those that combine several measures and direct them first to the neighbourhoods where people are most at risk.</p>",
      "questionGroups": [
        {
          "category": "MATCHING_HEADINGS",
          "title": "List of Headings",
          "options": [
            "i. A cycle that makes the problem worse",
            "ii. Measuring city heat from space",
            "iii. A long-recognised effect",
            "iv. An unequal burden",
            "v. Hard surfaces versus vegetation",
            "vi. Altering roofs and roads",
            "vii. The rising cost of cooling buildings",
            "viii. Why warmth lingers in city streets",
            "ix. A favoured approach and its limitations",
            "x. Limiting the size of cities"
          ],
          "questions": [
            {
              "questionNumber": 14,
              "promptText": "Paragraph A",
              "correctAnswers": [
                "iii"
              ],
              "evidence": "As early as the 1810s, Luke Howard",
              "explanation": "Paragraph A shows that the city–countryside difference was first recorded by Luke Howard in the 1810s, and has 'since been measured' everywhere. 'Long-recognised' paraphrases 'as early as the 1810s'.\nTrap: ii. The paragraph is about measuring temperature, but not from space."
            },
            {
              "questionNumber": 15,
              "promptText": "Paragraph B",
              "correctAnswers": [
                "v"
              ],
              "evidence": "The main cause lies in the materials from which cities are built.",
              "explanation": "Paragraph B contrasts city materials (asphalt, concrete, brick) that store heat with plants that cool the air through evaporation: hard surfaces versus vegetation."
            },
            {
              "questionNumber": 16,
              "promptText": "Paragraph C",
              "correctAnswers": [
                "viii"
              ],
              "evidence": "The heat absorbed during the day is released slowly after sunset",
              "explanation": "Paragraph C explains why heat stays in the city: it is released slowly at night, absorbed by the buildings opposite, and not carried away by the wind. 'Lingers' = stays."
            },
            {
              "questionNumber": 17,
              "promptText": "Paragraph D",
              "correctAnswers": [
                "i"
              ],
              "evidence": "This sets up an unfortunate cycle.",
              "explanation": "Paragraph D describes a cycle: heat increases the use of air conditioning, which adds more heat.\nTrap: vii. Air conditioning is mentioned, but the paragraph says nothing about its cost."
            },
            {
              "questionNumber": 18,
              "promptText": "Paragraph E",
              "correctAnswers": [
                "iv"
              ],
              "evidence": "Nor is the burden shared equally within a city.",
              "explanation": "Paragraph E is about who suffers most: elderly people, young children and the sick, and poorer neighbourhoods that are hotter. 'Unequal burden' = 'the burden is not shared equally'."
            },
            {
              "questionNumber": 19,
              "promptText": "Paragraph F",
              "correctAnswers": [
                "vi"
              ],
              "evidence": "One of the simplest is to change the colour of the city.",
              "explanation": "Paragraph F covers cool roofs, lighter road surfaces and green roofs: changes to roofs and roads."
            },
            {
              "questionNumber": 20,
              "promptText": "Paragraph G",
              "correctAnswers": [
                "ix"
              ],
              "evidence": "Trees, however, are widely considered the most valuable single measure",
              "explanation": "'A favoured approach' = trees, 'widely considered the most valuable single measure'. 'Its limitations' = trees 'take years to grow' and need 'space, water and regular care'."
            }
          ]
        },
        {
          "category": "SUMMARY_WORD_LIST",
          "title": "Why cities are warmer than the countryside",
          "options": [
            "A. shade",
            "B. moisture",
            "C. traffic",
            "D. heat",
            "E. wind",
            "F. rain",
            "G. evaporation",
            "H. light",
            "I. pollution"
          ],
          "layout": {
            "kind": "summary",
            "paragraphs": [
              "Building materials such as asphalt and concrete take in much of the sunlight that reaches them and keep this energy in the form of {{21}}. In the countryside, plants give off water through their leaves, and the {{22}} of this water lowers the temperature of the air nearby. In city centres, by contrast, there is little {{23}} because the ground is mostly covered. After dark, the stored warmth is released, but tall buildings absorb much of it, and they also reduce the {{24}} that could carry warm air out of the streets."
            ]
          },
          "questions": [
            {
              "questionNumber": 21,
              "promptText": "",
              "correctAnswers": [
                "D"
              ],
              "evidence": "store that energy as heat",
              "explanation": "Paraphrase: 'keep this energy in the form of' = 'store that energy as'.\nTrap: H (light). The materials absorb sunlight, but what they store is heat."
            },
            {
              "questionNumber": 22,
              "promptText": "",
              "correctAnswers": [
                "G"
              ],
              "evidence": "the evaporation of this water cools the air around them",
              "explanation": "Paraphrase: 'lowers the temperature of the air nearby' = 'cools the air around them'.\nTrap: A (shade). Trees give shade (paragraph G), but in paragraph B the cooling comes from evaporation."
            },
            {
              "questionNumber": 23,
              "promptText": "",
              "correctAnswers": [
                "B"
              ],
              "evidence": "far less moisture is available",
              "explanation": "Paraphrase: 'the ground is mostly covered' = 'most of the ground is sealed under hard surfaces'; 'there is little' = 'far less … is available'.\nTrap: F (rain). Rain is not mentioned here."
            },
            {
              "questionNumber": 24,
              "promptText": "",
              "correctAnswers": [
                "E"
              ],
              "evidence": "The buildings also slow the wind that might otherwise carry the warm air away.",
              "explanation": "Paraphrase: 'reduce' = 'slow'; 'carry warm air out of the streets' = 'carry the warm air away'.\nTrap: C (traffic). Vehicles add heat (paragraph D); they do not remove it."
            }
          ]
        },
        {
          "category": "MCQ_MULTIPLE",
          "prompt": "Which TWO drawbacks of ways of cooling cities are mentioned in the passage?",
          "options": [
            "A. Reflective road surfaces can produce uncomfortable glare.",
            "B. Cool roofs are expensive to keep clean.",
            "C. Trees do not become fully effective for a long time.",
            "D. Green roofs can let water leak into buildings.",
            "E. Reflective coatings wear away within a few years."
          ],
          "questions": [
            {
              "questionNumber": 25,
              "promptText": "",
              "correctAnswers": [
                "A",
                "C"
              ],
              "evidence": "reflected sunlight can make streets uncomfortably bright for pedestrians",
              "explanation": "A: 'uncomfortable glare' = 'uncomfortably bright for pedestrians' (paragraph F).\nC: 'do not become fully effective for a long time' = 'trees take years to grow' (paragraph G).\nB, D and E are not mentioned. Green roofs are said to hold rainwater, not to leak it."
            },
            {
              "questionNumber": 26,
              "promptText": "",
              "correctAnswers": [
                "A",
                "C"
              ],
              "evidence": "But trees take years to grow",
              "explanation": "A: 'uncomfortable glare' = 'uncomfortably bright for pedestrians' (paragraph F).\nC: 'do not become fully effective for a long time' = 'trees take years to grow' (paragraph G).\nB, D and E are not mentioned. Green roofs are said to hold rainwater, not to leak it."
            }
          ]
        }
      ]
    },
    {
      "sectionNumber": 3,
      "title": "The uses of boredom",
      "passageHtml": "<p>Few emotions have a worse reputation than boredom. It is associated with idleness, with dull jobs and long journeys, and, in children, with the complaint that there is 'nothing to do'. For most of the twentieth century it attracted little scientific interest: it seemed too trivial, and too vague, to be worth studying. That has changed. Over the past two decades, psychologists and neuroscientists have begun to treat boredom as a subject in its own right, and the picture that is emerging is more complicated, and in some ways more interesting, than its reputation would suggest.</p><p>One early difficulty was simply agreeing on what boredom is. In 2012 a team led by John Eastwood, a psychologist at York University in Toronto, proposed a definition that has since been widely adopted: boredom is 'the aversive experience of wanting, but being unable, to engage in satisfying activity'. The definition is useful because it separates boredom from states with which it is often confused. A person lying on a beach with nothing to do is not necessarily bored; what matters is whether they want to be occupied and cannot find anything that holds their attention. Eastwood's group located the problem in attention itself: we are bored when our minds fail to engage with the world around us, and we are aware of that failure.</p><p>Just how unpleasant the experience can be was demonstrated by an experiment published in 2014 by Timothy Wilson and his colleagues at the University of Virginia. Volunteers were asked to sit alone in a bare room for between six and fifteen minutes with nothing to do except think. Most reported that they did not enjoy it. In one version of the study, participants could press a button that gave them a mild electric shock, even though they had earlier said that they would pay money to avoid being shocked. Two-thirds of the men and a quarter of the women shocked themselves at least once rather than sit quietly with their thoughts. One man pressed the button 190 times.</p><p>Results like these have encouraged researchers to think of boredom as a signal rather than a fault. According to James Danckert, a cognitive neuroscientist at the University of Waterloo in Canada, boredom works in a similar way to pain or hunger: it is unpleasant precisely so that we will act on it. Just as hunger prompts us to look for food, boredom tells us that what we are doing is no longer worth our while and pushes us to find something better. On this view, the feeling itself is neither good nor bad; what matters is how we respond. Someone who reacts by starting a new project is using the signal well. Someone who reacts by eating out of habit, gambling or seeking thrills for their own sake is not, and studies have linked a tendency to become bored easily with a range of such behaviours.</p><p>There is less agreement about what sets the signal off. Erin Westgate, a social psychologist who worked with Wilson in Virginia, has argued that attention is only part of the story. In the model she developed with him, an activity becomes boring when it fails in one of two ways: when we cannot keep our attention on it, because it is too easy or too difficult for us, or when it seems to lack meaning. The second point helps to explain why some people happily spend hours on activities that others find tedious, such as repairing an old car, and why even an absorbing task can feel dull if we can see no reason for doing it.</p><p>The most widely reported claim about boredom, however, concerns creativity. In a 2014 study, the British psychologists Sandi Mann and Rebekah Cadman asked one group of participants to spend fifteen minutes copying numbers out of a telephone directory. Afterwards, these participants were asked to think of as many uses as they could for a pair of plastic cups, and they came up with more ideas than a group that had not done the copying. In a second experiment, a group that only read the numbers, rather than writing them out, did better still. The researchers suggested that the duller task left more room for the mind to wander, and that daydreaming may be what links boredom to creative thought.</p><p>It would be easy to conclude from this that boredom is good for us, and some popular writers have done just that, urging parents to leave children to entertain themselves and adults to put away their phones. Yet the evidence does not support such a confident conclusion. Experiments of this kind involve fairly small groups of people performing artificial tasks for short periods, and the effects they find are modest. More importantly, they show that boredom can be followed by creative thinking, not that it reliably produces it. For every bored person who comes up with a new idea, there may be many more who simply reach for a snack.</p><p>What does seem clear is that the opportunity to be bored is becoming rarer. With a smartphone in their pocket, few people now need to experience even a minute of empty time, whether they are waiting for a bus or standing in a queue. Whether this matters is still uncertain, since there have been very few long-term studies. But if boredom really is a signal, the habit of silencing it the moment it appears deserves more attention than it has received. The danger is not that we will lose some mysterious source of creativity, but that a warning which is always switched off can no longer tell us anything about the way we are living.</p>",
      "questionGroups": [
        {
          "category": "MCQ_SINGLE",
          "questions": [
            {
              "questionNumber": 27,
              "promptText": "According to the first paragraph, why did scientists pay little attention to boredom in the past?",
              "options": [
                "A. It seemed too unimportant and too poorly defined.",
                "B. It was regarded mainly as a problem of childhood.",
                "C. It was difficult to produce in a laboratory.",
                "D. It was thought to be the result of laziness."
              ],
              "correctAnswers": [
                "A"
              ],
              "evidence": "it seemed too trivial, and too vague, to be worth studying",
              "explanation": "Paraphrase: 'too unimportant' = 'too trivial'; 'too poorly defined' = 'too vague'.\nWhy not B or D: children and idleness are part of boredom's reputation, not the reason scientists ignored it. C is not mentioned."
            },
            {
              "questionNumber": 28,
              "promptText": "What does the writer say about Eastwood's definition of boredom?",
              "options": [
                "A. It has been criticised by other researchers.",
                "B. It applies mainly to people with dull jobs.",
                "C. It distinguishes boredom from simply having nothing to do.",
                "D. It was based on a study of people on holiday."
              ],
              "correctAnswers": [
                "C"
              ],
              "evidence": "The definition is useful because it separates boredom from states with which it is often confused.",
              "explanation": "The definition 'separates boredom from states with which it is often confused': a person on a beach with nothing to do is not necessarily bored.\nWhy not A: the definition 'has since been widely adopted'. Why not D: the beach is only an example, not a study."
            },
            {
              "questionNumber": 29,
              "promptText": "In the University of Virginia experiment, the participants who gave themselves an electric shock",
              "options": [
                "A. had been told that the shock would be very painful.",
                "B. had all been in the room for fifteen minutes.",
                "C. wanted to bring the experiment to an end.",
                "D. had previously said they would pay to avoid one."
              ],
              "correctAnswers": [
                "D"
              ],
              "evidence": "even though they had earlier said that they would pay money to avoid being shocked",
              "explanation": "Paraphrase: 'previously' = 'earlier'; 'pay to avoid one' = 'pay money to avoid being shocked'.\nWhy not A: the shock was 'mild'. Why not B: the time was 'between six and fifteen minutes'. C is not mentioned."
            },
            {
              "questionNumber": 30,
              "promptText": "The writer mentions hunger in the fourth paragraph in order to",
              "options": [
                "A. show that boredom is a physical rather than a mental state.",
                "B. suggest that bored people often eat too much.",
                "C. explain how boredom may make people change what they are doing.",
                "D. compare how strong different unpleasant feelings are."
              ],
              "correctAnswers": [
                "C"
              ],
              "evidence": "Just as hunger prompts us to look for food, boredom tells us that what we are doing is no longer worth our while and pushes us to find something better.",
              "explanation": "Hunger is an analogy: just as hunger makes us look for food, boredom 'pushes us to find something better'.\nTrap: B. Eating out of habit is mentioned later as one bad response to boredom, not as the reason for the comparison."
            }
          ]
        },
        {
          "category": "YNNG",
          "questions": [
            {
              "questionNumber": 31,
              "promptText": "People who enjoy repairing cars are less likely than others to become bored.",
              "correctAnswers": [
                "NOT GIVEN"
              ],
              "evidence": "some people happily spend hours on activities that others find tedious, such as repairing an old car",
              "explanation": "Repairing a car is only an example of a task that is meaningful to some people and tedious to others. The writer says nothing about whether these people are less easily bored in general."
            },
            {
              "questionNumber": 32,
              "promptText": "Some popular writers have exaggerated the benefits of boredom.",
              "correctAnswers": [
                "YES"
              ],
              "evidence": "Yet the evidence does not support such a confident conclusion.",
              "explanation": "Popular writers concluded that 'boredom is good for us', and the writer says the evidence 'does not support such a confident conclusion'. That agrees with 'exaggerated the benefits'."
            },
            {
              "questionNumber": 33,
              "promptText": "Studies such as Mann's prove that boredom leads to creative thinking.",
              "correctAnswers": [
                "NO"
              ],
              "evidence": "they show that boredom can be followed by creative thinking, not that it reliably produces it",
              "explanation": "The writer says the studies show boredom 'can be followed by' creativity, 'not that it reliably produces it'. 'Prove that boredom leads to' contradicts this."
            },
            {
              "questionNumber": 34,
              "promptText": "Smartphones have made it less common for people to experience boredom.",
              "correctAnswers": [
                "YES"
              ],
              "evidence": "the opportunity to be bored is becoming rarer",
              "explanation": "Paraphrase: 'less common' = 'becoming rarer'. The writer links this directly to phones: 'with a smartphone in their pocket, few people now need to experience even a minute of empty time'."
            },
            {
              "questionNumber": 35,
              "promptText": "Researchers have shown that losing the experience of boredom is harmful.",
              "correctAnswers": [
                "NO"
              ],
              "evidence": "Whether this matters is still uncertain, since there have been very few long-term studies.",
              "explanation": "The writer says it is 'still uncertain' whether having less boredom matters. A claim that harm has been shown contradicts this.\nTrap: the writer worries about silencing boredom, but presents that as a concern, not a proven result."
            }
          ]
        },
        {
          "category": "MATCHING_FEATURES",
          "title": "List of Researchers",
          "instructions": "Look at the following statements (Questions 36–40) and the list of researchers below.\nMatch each statement with the correct researcher, **A–E**.\nChoose the correct letter, **A–E**.\n**NB** You may use any letter more than once.",
          "options": [
            "A. John Eastwood",
            "B. Timothy Wilson",
            "C. James Danckert",
            "D. Erin Westgate",
            "E. Sandi Mann and Rebekah Cadman"
          ],
          "optionsReusable": true,
          "questions": [
            {
              "questionNumber": 36,
              "promptText": "Letting the mind wander may explain why boredom is sometimes followed by new ideas.",
              "correctAnswers": [
                "E"
              ],
              "evidence": "daydreaming may be what links boredom to creative thought",
              "explanation": "Paraphrase: 'letting the mind wander' = 'daydreaming'; 'new ideas' = 'creative thought'. This was Mann and Cadman's suggestion after their phone-directory experiments."
            },
            {
              "questionNumber": 37,
              "promptText": "A task may be boring because it does not seem to have any purpose.",
              "correctAnswers": [
                "D"
              ],
              "evidence": "or when it seems to lack meaning",
              "explanation": "Westgate's model says an activity is boring when we cannot keep our attention on it 'or when it seems to lack meaning'. 'Does not seem to have any purpose' = 'seems to lack meaning'.\nTrap: A. Eastwood also discusses boredom, but his group 'located the problem in attention itself'."
            },
            {
              "questionNumber": 38,
              "promptText": "Many people dislike being left alone with nothing to do but think.",
              "correctAnswers": [
                "B"
              ],
              "evidence": "Most reported that they did not enjoy it.",
              "explanation": "In Wilson's experiment, volunteers sat alone 'with nothing to do except think', and most 'did not enjoy it'."
            },
            {
              "questionNumber": 39,
              "promptText": "Boredom is meant to feel unpleasant so that people will do something about it.",
              "correctAnswers": [
                "C"
              ],
              "evidence": "it is unpleasant precisely so that we will act on it",
              "explanation": "Paraphrase: 'do something about it' = 'act on it'. Danckert compares boredom to pain and hunger, which are also unpleasant so that we respond to them."
            },
            {
              "questionNumber": 40,
              "promptText": "Being bored involves wanting to be busy but being unable to find anything satisfying to do.",
              "correctAnswers": [
                "A"
              ],
              "evidence": "the aversive experience of wanting, but being unable, to engage in satisfying activity",
              "explanation": "This paraphrases the definition proposed by Eastwood's team: 'wanting, but being unable, to engage in satisfying activity'."
            }
          ]
        }
      ]
    }
  ]
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Reading Mock Test 1 (first edition) (retired: hidden from the test list, kept for old attempts)
-- Source: content/tests/reading-mock-1-first-edition.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'a1111111-1111-1111-1111-111111111111',
  'Academic Reading Mock Test 1 (first edition)',
  'full_mock',
  'reading',
  false,
  NULL,
  $_JSON_${
  "sections": [
    {
      "sectionNumber": 1,
      "title": "Section 1: The History of Chocolate",
      "passageHtml": "<p>For thousands of years, chocolate has held a revered status among human civilizations. The story of chocolate began in ancient Mesoamerica, present-day Mexico and Central America, where wild cacao trees flourished in tropical rainforests. Botanical and archaeological evidence suggests that the Olmec civilization was the first documented culture to cultivate cacao plants around 1500 BCE. They harvested the large, colorful pods, extracted the bitter seeds, and ground them into a ceremonial paste.</p><p>Following the Olmecs, the Maya developed an intricate chocolate culture. Unlike the sweet confectionery enjoyed today, ancient Mayan chocolate was consumed exclusively as a bitter, frothy liquid. The Maya harvested cacao beans, fermented them, roasted them over clay grills, and pulverized them between volcanic stones. They mixed this paste with water, fiery chili peppers, and cornmeal, pouring the mixture repeatedly between tall vessels from shoulder height until a thick, luxurious froth formed on top. Cacao was considered divine—a sacred gift from the gods associated with Quetzalcoatl. It was consumed during royal weddings, religious sacrifices, and diplomatic summits.</p><p>Because cacao beans were rare, prized, and portable, they functioned as an official currency throughout Mesoamerica. In Aztec markets, one could purchase a turkey hen for one hundred cacao beans, a freshly picked avocado for three beans, and the daily labor of a porter for twenty beans. When Spanish conquistador Hernán Cortés arrived at the Aztec capital of Tenochtitlan in 1519, Emperor Montezuma II reportedly consumed dozens of golden goblets of frothy cacao every day before visiting his court.</p><p>Upon returning to Spain, Spanish explorers initially found the unsweetened beverage repulsive. However, once Spanish royal chefs heated the liquid and blended it with cane sugar, vanilla, and cinnamon, chocolate became an elite sensation. For over a century, Spain kept the secret of chocolate preparation hidden from rival European powers. When chocolate houses finally opened in London, Paris, and Amsterdam in the seventeenth century, a single cup cost more than an ordinary laborer earned in a week, restricting its consumption strictly to the royal court and aristocracy.</p><p>The transformation of chocolate from a luxury liquid into an accessible solid food occurred during the Industrial Revolution. In 1828, Dutch chemist Coenraad van Houten patented the hydraulic cocoa press, which squeezed out almost half the natural fat—cocoa butter—from pulverized beans, leaving behind a fine powder that could easily dissolve in milk or water. In 1847, British confectioner J.S. Fry & Sons combined cocoa powder, sugar, and melted cocoa butter to cast the first commercially mass-produced chocolate bar. Thirty years later in Switzerland, Rodolphe Lindt invented the conching machine, which continuously rolled chocolate paste for seventy-two hours, producing the velvety, melt-in-the-mouth texture enjoyed globally today.</p>",
      "questionGroups": [
        {
          "category": "TFNG",
          "questions": [
            {
              "questionNumber": 1,
              "promptText": "The Olmec civilization was the first documented culture to cultivate cacao plants.",
              "correctAnswers": [
                "TRUE",
                "T"
              ],
              "explanation": "Paragraph 1 states: 'botanical and archaeological evidence suggests that the Olmec civilization was the first documented culture to cultivate cacao plants around 1500 BCE.'"
            },
            {
              "questionNumber": 2,
              "promptText": "Mayan chocolate drinks were sweetened with sugar cane.",
              "correctAnswers": [
                "FALSE",
                "F"
              ],
              "explanation": "Paragraph 2 says Mayan chocolate was 'consumed exclusively as a bitter, frothy liquid', unlike today's sweet chocolate. A drink that was only ever bitter was not sweetened, so the statement contradicts the passage. Sugar appears only later, when Spanish chefs added it."
            },
            {
              "questionNumber": 3,
              "promptText": "Cacao beans could be used to pay for goods in Aztec markets.",
              "correctAnswers": [
                "TRUE",
                "T"
              ],
              "explanation": "Paragraph 3: cacao beans 'functioned as an official currency', and in Aztec markets 'one could purchase a turkey hen for one hundred cacao beans'."
            },
            {
              "questionNumber": 4,
              "promptText": "The Spanish explorers liked the taste of the cacao drink as soon as they tried it.",
              "correctAnswers": [
                "FALSE",
                "F"
              ],
              "explanation": "Paragraph 4: Spanish explorers 'initially found the unsweetened beverage repulsive'. Finding it repulsive at first is the opposite of liking it immediately."
            },
            {
              "questionNumber": 5,
              "promptText": "Spain kept the method of preparing chocolate secret from other European countries for more than a hundred years.",
              "correctAnswers": [
                "TRUE",
                "T"
              ],
              "explanation": "Paragraph 4 states: 'For over a century, Spain kept the secret of chocolate preparation hidden from rival European powers.'"
            },
            {
              "questionNumber": 6,
              "promptText": "The Dutch inventor Coenraad van Houten developed a method to extract cacao butter using steam engines.",
              "correctAnswers": [
                "NOT GIVEN",
                "NG"
              ],
              "explanation": "Paragraph 5 mentions he patented the hydraulic cocoa press, but no mention is made of steam engines."
            },
            {
              "questionNumber": 7,
              "promptText": "The first chocolate bar made by J.S. Fry & Sons sold well as soon as it appeared.",
              "correctAnswers": [
                "NOT GIVEN",
                "NG"
              ],
              "explanation": "Paragraph 5 says Fry & Sons cast 'the first commercially mass-produced chocolate bar' in 1847, but it says nothing about how well the bar sold. Mass production does not prove commercial success."
            }
          ]
        },
        {
          "category": "NOTE_COMPLETION",
          "wordLimit": {
            "words": 2,
            "number": true
          },
          "layout": {
            "kind": "notes",
            "title": "The history of chocolate",
            "lines": [
              {
                "text": "The Maya",
                "heading": true
              },
              {
                "text": "drank chocolate as a bitter liquid made from ground cacao, water, chili peppers and {{8}}",
                "indent": 1
              },
              {
                "text": "Europe",
                "heading": true
              },
              {
                "text": "17th century: the price was so high that only the {{9}} and the aristocracy drank it",
                "indent": 1
              },
              {
                "text": "The Industrial Revolution",
                "heading": true
              },
              {
                "text": "1828: Van Houten's press removed almost half of the natural {{10}} from the beans",
                "indent": 1
              },
              {
                "text": "1847: a British company produced the first chocolate {{11}} to be made in large quantities",
                "indent": 1
              },
              {
                "text": "Lindt's {{12}} machine gave chocolate a smoother texture",
                "indent": 1
              },
              {
                "text": "the machine rolled the paste without stopping for {{13}} hours",
                "indent": 2
              }
            ]
          },
          "questions": [
            {
              "questionNumber": 8,
              "promptText": "",
              "correctAnswers": [
                "cornmeal"
              ],
              "explanation": "Paragraph 2: they mixed the paste 'with water, fiery chili peppers, and cornmeal'. Answers must be words from the passage, so 'maize' is not accepted."
            },
            {
              "questionNumber": 9,
              "promptText": "",
              "correctAnswers": [
                "royal court"
              ],
              "explanation": "Paragraph 4: the high price restricted consumption 'strictly to the royal court and aristocracy'. 'Aristocracy' already follows the gap, so it cannot be the answer."
            },
            {
              "questionNumber": 10,
              "promptText": "",
              "correctAnswers": [
                "fat",
                "cocoa butter"
              ],
              "explanation": "Paragraph 5 states the press 'squeezed out almost half the natural fat—cocoa butter'."
            },
            {
              "questionNumber": 11,
              "promptText": "",
              "correctAnswers": [
                "bar"
              ],
              "explanation": "Paragraph 5: J.S. Fry & Sons cast 'the first commercially mass-produced chocolate bar'. 'Chocolate' is already in the sentence, so the answer is 'bar'."
            },
            {
              "questionNumber": 12,
              "promptText": "",
              "correctAnswers": [
                "conching"
              ],
              "explanation": "Paragraph 5: Lindt invented 'the conching machine', producing a 'velvety, melt-in-the-mouth texture'."
            },
            {
              "questionNumber": 13,
              "promptText": "",
              "correctAnswers": [
                "seventy-two",
                "seventy two",
                "72"
              ],
              "explanation": "Paragraph 5: the conching machine 'continuously rolled chocolate paste for seventy-two hours'. Writing the number as 72 is also correct."
            }
          ]
        }
      ]
    },
    {
      "sectionNumber": 2,
      "title": "Section 2: Urban Farming Innovations",
      "passageHtml": "<p><strong>Paragraph A:</strong> By 2050, the human population residing in urban agglomerations is projected to surpass 6.5 billion. Meeting the nutritional demands of these swelling cities presents a colossal ecological dilemma. Conventional open-field agriculture currently accounts for nearly seventy percent of all freshwater withdrawals globally, triggers catastrophic deforestation, and causes severe topsoil degradation through synthetic pesticide and fertilizer runoff. Furthermore, long-distance supply chains generate immense carbon footprints as perishable produce travels thousands of kilometers before reaching grocery shelves.</p><p><strong>Paragraph B:</strong> In response to these pressing crises, agricultural architects and agronomists have pioneered vertical farming—the cultivation of crops in vertically stacked layers inside controlled indoor environments. By repurposing abandoned warehouses, subterranean parking structures, and retrofitted shipping containers within city cores, vertical farms utilize spatial architecture rather than expansive terrestrial acreage. A single ten-story indoor facility can yield agricultural output equivalent to hundreds of acres of rural farmland while occupying a negligible urban footprint.</p><p><strong>Paragraph C:</strong> The mechanical backbone of modern vertical agriculture comprises closed-loop hydroponic and aeroponic systems. In hydroponics, plant roots are submerged in oxygenated, mineral-infused water without any soil. Aeroponics takes this efficiency even further by suspending root structures in mid-air and misting them intermittently with a nutrient aerosol. Because these closed-loop mechanisms continuously filter, sterilize, and recirculate moisture, they consume up to ninety-five percent less water than conventional irrigation methods.</p><p><strong>Paragraph D:</strong> Lighting technology has also experienced quantum leaps. Early indoor growing operations relied on high-pressure sodium fixtures that generated excessive heat and consumed vast electrical loads. Today, hyper-efficient solid-state Light Emitting Diodes (LEDs) deliver tailored light spectrums—specifically optimized red and blue wavelengths—that accelerate photosynthesis while minimizing energy waste. Intelligent sensors monitor humidity, carbon dioxide concentrations, and ambient temperature, automatically calibrating microclimates for optimal plant growth.</p><p><strong>Paragraph E:</strong> Locating food production in close proximity to end consumers eliminates the phenomenon known as 'food miles.' Crops can be harvested at peak nutritional ripeness and delivered to local markets within hours rather than weeks, dramatically reducing spoilage, refrigeration costs, and transit emissions. Moreover, because indoor facilities are hermetically sealed from atmospheric weather extremes and pests, crops can be cultivated continuously year-round without the application of chemical herbicides or insecticides.</p><p><strong>Paragraph F:</strong> Despite these compelling advantages, vertical farming faces formidable economic hurdles. The capital expenditure required to install automated climate systems, LED lighting matrices, and sensor arrays remains prohibitive. Critics also note that powering indoor grow lights with fossil-fuel electricity merely shifts the environmental burden from land degradation to grid greenhouse gas emissions. Until renewable energy becomes universal and hardware costs decline, urban vertical farms will likely remain focused on high-margin specialty crops, serving as an indispensable supplement to, rather than a total replacement for, regenerative rural agriculture.</p>",
      "questionGroups": [
        {
          "category": "MATCHING_HEADINGS",
          "title": "List of Headings",
          "options": [
            "i. Making productive use of limited urban space",
            "ii. The benefits of growing food close to where it is eaten",
            "iii. Obstacles that may limit future growth",
            "iv. Improvements in lighting and climate control",
            "v. The environmental cost of conventional agriculture",
            "vi. Growing systems that greatly reduce water use",
            "vii. Why city populations are growing so quickly",
            "viii. The nutritional value of freshly harvested crops",
            "ix. Government support for urban agriculture"
          ],
          "questions": [
            {
              "questionNumber": 14,
              "promptText": "Paragraph A",
              "correctAnswers": [
                "v"
              ],
              "explanation": "Paragraph A is about the damage conventional farming does: freshwater use, deforestation, soil degradation and transport emissions. Heading vii is a trap: the paragraph mentions urban population growth but never explains why it is happening."
            },
            {
              "questionNumber": 15,
              "promptText": "Paragraph B",
              "correctAnswers": [
                "i"
              ],
              "explanation": "Paragraph B explains how vertical farms utilize vertical architecture in warehouses to yield huge output on tiny spatial footprints."
            },
            {
              "questionNumber": 16,
              "promptText": "Paragraph C",
              "correctAnswers": [
                "vi"
              ],
              "explanation": "Paragraph C describes closed-loop hydroponic and aeroponic systems that save up to 95% of water."
            },
            {
              "questionNumber": 17,
              "promptText": "Paragraph D",
              "correctAnswers": [
                "iv"
              ],
              "explanation": "Paragraph D covers hyper-efficient solid-state LEDs emitting tailored red and blue spectral wavelengths."
            },
            {
              "questionNumber": 18,
              "promptText": "Paragraph E",
              "correctAnswers": [
                "ii"
              ],
              "explanation": "Paragraph E is about producing food near consumers, which cuts 'food miles', spoilage and transport emissions. Heading viii is a trap: ripeness is mentioned only as one benefit of local production, not as the main idea."
            },
            {
              "questionNumber": 19,
              "promptText": "Paragraph F",
              "correctAnswers": [
                "iii"
              ],
              "explanation": "Paragraph F covers economic obstacles, capital expenditures, and electrical grid consumption."
            }
          ]
        },
        {
          "category": "MCQ_SINGLE",
          "questions": [
            {
              "questionNumber": 20,
              "promptText": "What percentage of global freshwater withdrawals is consumed by traditional open-field farming?",
              "options": [
                "A. Approximately thirty percent",
                "B. Nearly fifty percent",
                "C. Nearly seventy percent",
                "D. More than ninety percent"
              ],
              "correctAnswers": [
                "C"
              ],
              "explanation": "Paragraph A states: 'Conventional open-field agriculture currently accounts for nearly seventy percent of all freshwater withdrawals globally.'"
            },
            {
              "questionNumber": 21,
              "promptText": "How do aeroponic systems deliver nutrients to plant roots?",
              "options": [
                "A. By submerging roots continuously in still mineral pools",
                "B. Via capillary action through synthetic volcanic sponges",
                "C. Through decomposing organic topsoil fertilizers",
                "D. By spraying them at intervals with a nutrient mist"
              ],
              "correctAnswers": [
                "D"
              ],
              "explanation": "Paragraph C states aeroponics operates by 'suspending root structures in mid-air and misting them intermittently with a nutrient aerosol.'"
            },
            {
              "questionNumber": 22,
              "promptText": "Modern horticultural LED fixtures primarily emit which wavelengths of light to stimulate growth?",
              "options": [
                "A. Red and blue",
                "B. Green and amber",
                "C. Infrared and ultraviolet",
                "D. Full-spectrum white exclusively"
              ],
              "correctAnswers": [
                "A"
              ],
              "explanation": "Paragraph D states LEDs deliver 'specifically optimized red and blue wavelengths—that accelerate photosynthesis'."
            },
            {
              "questionNumber": 23,
              "promptText": "The term 'food miles' directly relates to:",
              "options": [
                "A. The fuel efficiency of tractors on rural farms",
                "B. How far food travels to reach consumers",
                "C. The area of land needed to feed one urban resident",
                "D. The maximum delivery radius of electric delivery vans"
              ],
              "correctAnswers": [
                "B"
              ],
              "explanation": "Paragraph E refers to food miles in the context of transport distance from harvest to table."
            },
            {
              "questionNumber": 24,
              "promptText": "Why do vertical farms avoid chemical pesticides and herbicides?",
              "options": [
                "A. Government regulations forbid chemical use in all city centers",
                "B. Artificial grow lights destroy all bacterial organisms",
                "C. Plant roots are naturally immune to disease in water",
                "D. Pests cannot get into the sealed growing areas"
              ],
              "correctAnswers": [
                "D"
              ],
              "explanation": "Paragraph E states: 'because indoor facilities are hermetically sealed from atmospheric weather extremes and pests, crops can be cultivated continuously year-round without the application of chemical herbicides or insecticides.'"
            },
            {
              "questionNumber": 25,
              "promptText": "What is the primary ecological criticism leveled against current indoor vertical farming?",
              "options": [
                "A. Emissions from the fossil-fuel electricity they use",
                "B. Excessive disposal of single-use plastic hydroponic tubing",
                "C. Inability of human laborers to work in high-humidity indoor zones",
                "D. Contamination of municipal water tables from concentrated mineral runoff"
              ],
              "correctAnswers": [
                "A"
              ],
              "explanation": "Paragraph F notes: 'Critics also note that powering indoor grow lights with fossil-fuel electricity merely shifts the environmental burden from land degradation to grid greenhouse gas emissions.'"
            },
            {
              "questionNumber": 26,
              "promptText": "According to the passage, vertical farming in the near future will most likely:",
              "options": [
                "A. Replace all rural grain and cereal cultivation",
                "B. Collapse entirely due to escalating global energy prices",
                "C. Supplement rather than replace rural farming",
                "D. Be restricted strictly to research institutions"
              ],
              "correctAnswers": [
                "C"
              ],
              "explanation": "Paragraph F concludes that vertical farms will serve as 'an indispensable supplement to, rather than a total replacement for, regenerative rural agriculture.'"
            }
          ]
        }
      ]
    },
    {
      "sectionNumber": 3,
      "title": "Section 3: Neuroplasticity and Language Learning",
      "passageHtml": "<p>Throughout much of the twentieth century, conventional neuroscience operated under the deterministic belief that the adult human brain was structurally immutable. It was widely accepted that after a burst of development during early childhood, the brain's neural architecture solidified like dried concrete, with neurons progressively degenerating with age. Any severe cognitive deficit or language loss incurred in adulthood was considered permanent. However, groundbreaking discoveries in functional neuroimaging have shattered this static paradigm, revealing an extraordinary lifelong characteristic known as neuroplasticity—the brain's capacity to reorganize its neural pathways and forge new synaptic connections throughout adult life.</p><p>Nowhere is adult neuroplasticity more vividly demonstrated than in the acquisition of a second language. For decades, linguist Eric Lenneberg's Critical Period Hypothesis posited that fluent language acquisition was biologically tethered to childhood, closing abruptly at puberty when cerebral lateralization was thought to become fixed. Recent volumetric magnetic resonance imaging (MRI) studies have overturned this pessimistic prognosis. When adult learners undergo intensive second-language training, measurable structural changes occur within weeks. Grey matter density increases markedly in the left inferior parietal cortex, an area governing phonological processing and vocabulary acquisition, while the hippocampus grows measurably in volume.</p><p>Furthermore, acquiring an additional language profoundly enhances the structural integrity of white matter tracts. White matter consists of millions of myelin-insulated nerve fibers that transmit electrical signals between distant brain regions. A 2011 study by psychologist Dr. Ellen Bialystok and her colleagues found that older adults who had spoken two languages all their lives had better-preserved white matter in the corpus callosum—the broad band of nerve fibers connecting the left and right hemispheres. This bilateral coordination allows bilinguals to rapidly switch between distinct linguistic systems, conferring cognitive resilience that delays the clinical symptoms of dementia and Alzheimer's disease by an average of four to five years compared to monolinguals.</p><p>Nevertheless, adult language learners do encounter neurobiological differences compared to child learners. Children primarily absorb language implicitly through procedural memory, effortless immersion, and acoustic mimicry. In contrast, adult brains rely predominantly on declarative memory systems governed by the prefrontal cortex, utilizing analytical frameworks, explicit grammar rules, and conscious cognitive strategies. While adult learners may occasionally struggle with native phonemic pronunciation due to perceptual narrowing developed in infancy, their mature executive control network allows them to grasp complex syntactic and semantic concepts with greater rapid analytical precision than children.</p><p>In summary, the brain is not a static machine, but an adaptable muscle that remodels itself in direct response to rigorous mental exercise. Far from being a biological impossibility, learning a foreign language in adulthood constitutes one of the most potent cognitive workouts known to medical science, building cognitive reserve and preserving neural elasticity across the entire human lifespan.</p>",
      "questionGroups": [
        {
          "category": "TFNG",
          "questions": [
            {
              "questionNumber": 27,
              "promptText": "Twentieth-century neuroscientists believed that the adult brain could readily regenerate damaged neuronal circuits.",
              "correctAnswers": [
                "FALSE",
                "F"
              ],
              "explanation": "Paragraph 1 states scientists operated under the belief that the brain was structurally immutable and solidified like dried concrete."
            },
            {
              "questionNumber": 28,
              "promptText": "Intensive language training in adults can produce detectable structural brain modifications within weeks.",
              "correctAnswers": [
                "TRUE",
                "T"
              ],
              "explanation": "Paragraph 2 states: 'When adult learners undergo intensive second-language training, measurable structural changes occur within weeks.'"
            },
            {
              "questionNumber": 29,
              "promptText": "Grey matter density decreases in the inferior parietal cortex as adults learn vocabulary.",
              "correctAnswers": [
                "FALSE",
                "F"
              ],
              "explanation": "Paragraph 2 states: 'Grey matter density increases markedly in the left inferior parietal cortex.'"
            },
            {
              "questionNumber": 30,
              "promptText": "Dr. Ellen Bialystok conducted clinical trials on language learning in pediatric stroke patients.",
              "correctAnswers": [
                "NOT GIVEN",
                "NG"
              ],
              "explanation": "The text mentions Dr. Bialystok's research on bilinguals and white matter, but pediatric stroke patients are never mentioned."
            },
            {
              "questionNumber": 31,
              "promptText": "Bilingualism has been linked to delaying the onset of Alzheimer's symptoms by several years.",
              "correctAnswers": [
                "TRUE",
                "T"
              ],
              "explanation": "Paragraph 3 explicitly affirms: 'delays the clinical symptoms of dementia and Alzheimer's disease by an average of four to five years compared to monolinguals.'"
            },
            {
              "questionNumber": 32,
              "promptText": "Child language acquisition relies more heavily on declarative memory than adult learning does.",
              "correctAnswers": [
                "FALSE",
                "F"
              ],
              "explanation": "Paragraph 4 explains that children rely on procedural memory, whereas adults rely predominantly on declarative memory systems."
            }
          ]
        },
        {
          "category": "MCQ_SINGLE",
          "questions": [
            {
              "questionNumber": 33,
              "promptText": "The Critical Period Hypothesis originally maintained that:",
              "options": [
                "A. Adult brains produce more myelin than adolescent brains",
                "B. Language acquisition requires at least six hours of daily listening practice",
                "C. Second-language vocabulary is permanently stored in the right hemisphere",
                "D. The ability to become fluent in a language ends at around puberty"
              ],
              "correctAnswers": [
                "D"
              ],
              "explanation": "Paragraph 2 explains the hypothesis 'posited that fluent language acquisition was biologically tethered to childhood, closing abruptly at puberty'."
            },
            {
              "questionNumber": 34,
              "promptText": "What function does the corpus callosum serve in the human brain?",
              "options": [
                "A. It links the two halves of the brain",
                "B. It generates neural cells inside the hippocampus",
                "C. It separates sound processing from long-term memory",
                "D. It restricts procedural memory recall during speech production"
              ],
              "correctAnswers": [
                "A"
              ],
              "explanation": "Paragraph 3 defines the corpus callosum as 'the broad band of nerve fibers connecting the left and right hemispheres'."
            },
            {
              "questionNumber": 35,
              "promptText": "Why do adult language learners typically struggle more with native-like pronunciation?",
              "options": [
                "A. Decreased physical flexibility in adult vocal cords",
                "B. Perceptual narrowing established during infancy",
                "C. Total deterioration of the prefrontal cortex",
                "D. Inability to access procedural memory systems"
              ],
              "correctAnswers": [
                "B"
              ],
              "explanation": "Paragraph 4 notes: 'While adult learners may occasionally struggle with native phonemic pronunciation due to perceptual narrowing developed in infancy...'"
            },
            {
              "questionNumber": 36,
              "promptText": "Which advantage do adult learners exhibit over children when acquiring a language?",
              "options": [
                "A. Effortless unconscious procedural mimicry",
                "B. Faster instinctive accent acquisition",
                "C. A better analytical grasp of grammar",
                "D. Immunity to mental fatigue during long lessons"
              ],
              "correctAnswers": [
                "C"
              ],
              "explanation": "Paragraph 4 states their 'mature executive control network allows them to grasp complex syntactic and semantic concepts with greater rapid analytical precision than children.'"
            }
          ]
        },
        {
          "category": "SUMMARY_COMPLETION",
          "wordLimit": {
            "words": 1
          },
          "layout": {
            "kind": "summary",
            "title": "Learning a language as an adult",
            "paragraphs": [
              "For much of the twentieth century, scientists believed that the structure of the brain became fixed after early {{37}}. Brain imaging has since shown that adults keep forming new {{38}} connections throughout life. Although adults may find native-like pronunciation difficult, they can understand complex grammar quickly thanks to their mature {{39}} control network. In fact, learning a language as an adult helps to build cognitive {{40}}."
            ]
          },
          "questions": [
            {
              "questionNumber": 37,
              "promptText": "",
              "correctAnswers": [
                "childhood"
              ],
              "explanation": "Paragraph 1: 'after a burst of development during early childhood, the brain's neural architecture solidified'. 'Puberty' (Paragraph 2) is when the Critical Period Hypothesis said language learning closed, not when the brain's structure was thought to become fixed."
            },
            {
              "questionNumber": 38,
              "promptText": "",
              "correctAnswers": [
                "synaptic"
              ],
              "explanation": "Paragraph 1: the brain can 'forge new synaptic connections throughout adult life'. The passage says 'neural pathways', not 'neural connections', so 'neural' is not accepted."
            },
            {
              "questionNumber": 39,
              "promptText": "",
              "correctAnswers": [
                "executive"
              ],
              "explanation": "Paragraph 4: adults' 'mature executive control network allows them to grasp complex syntactic and semantic concepts'."
            },
            {
              "questionNumber": 40,
              "promptText": "",
              "correctAnswers": [
                "reserve"
              ],
              "explanation": "Paragraph 5: learning a foreign language in adulthood is a workout 'building cognitive reserve'."
            }
          ]
        }
      ]
    }
  ],
  "retired": true
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Writing Mock Test 1
-- Source: content/tests/writing-mock-1.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'b2222222-2222-2222-2222-222222222222',
  'Academic Writing Mock Test 1',
  'full_mock',
  'writing',
  false,
  NULL,
  $_JSON_${
  "tasks": [
    {
      "taskNumber": 1,
      "type": "bar_chart",
      "promptText": "The bar chart below shows the percentage of households with access to the internet in five countries in 2005 and 2015.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
      "visual": {
        "kind": "bar",
        "title": "Households with internet access, 2005 and 2015",
        "unit": "%",
        "max": 100,
        "categories": [
          "USA",
          "UK",
          "Japan",
          "Brazil",
          "Nigeria"
        ],
        "series": [
          {
            "name": "2005",
            "values": [
              60,
              55,
              65,
              20,
              5
            ]
          },
          {
            "name": "2015",
            "values": [
              85,
              90,
              93,
              58,
              35
            ]
          }
        ]
      }
    },
    {
      "taskNumber": 2,
      "type": "essay",
      "essayType": "discussion",
      "promptText": "Write about the following topic:\n\nSome people believe that universities should focus on providing academic skills and theoretical knowledge, while others think they should prepare students for employment.\n\nDiscuss both these views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
    }
  ]
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Writing Mock Test 2
-- Source: content/tests/writing-mock-2.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'b2222222-2222-2222-2222-222222222223',
  'Academic Writing Mock Test 2',
  'full_mock',
  'writing',
  true,
  NULL,
  $_JSON_${
  "tasks": [
    {
      "taskNumber": 1,
      "type": "line_graph",
      "promptText": "The graph below shows the percentage of workers in one European country who used four different ways of travelling to work between 1980 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
      "visual": {
        "kind": "line",
        "title": "Main way of travelling to work, 1980–2020",
        "unit": "%",
        "max": 70,
        "xLabels": [
          "1980",
          "1990",
          "2000",
          "2010",
          "2020"
        ],
        "series": [
          {
            "name": "Car",
            "values": [
              41,
              52,
              60,
              58,
              49
            ]
          },
          {
            "name": "Bus",
            "values": [
              34,
              26,
              18,
              15,
              14
            ]
          },
          {
            "name": "Train",
            "values": [
              15,
              13,
              12,
              14,
              17
            ]
          },
          {
            "name": "Bicycle",
            "values": [
              10,
              9,
              10,
              13,
              20
            ]
          }
        ]
      }
    },
    {
      "taskNumber": 2,
      "type": "essay",
      "essayType": "opinion",
      "promptText": "Write about the following topic:\n\nSome people believe that every young person should spend a year doing unpaid work in their local community before they start university or a job.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
    }
  ]
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Writing Mock Test 3
-- Source: content/tests/writing-mock-3.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'b2222222-2222-2222-2222-222222222224',
  'Academic Writing Mock Test 3',
  'full_mock',
  'writing',
  true,
  NULL,
  $_JSON_${
  "tasks": [
    {
      "taskNumber": 1,
      "type": "pie_chart",
      "promptText": "The charts below show how the household waste collected in one city was dealt with in 2005 and 2025.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
      "visual": {
        "kind": "pie",
        "title": "How household waste was dealt with, 2005 and 2025",
        "charts": [
          {
            "label": "2005",
            "slices": [
              {
                "label": "Landfill",
                "value": 62
              },
              {
                "label": "Recycling",
                "value": 18
              },
              {
                "label": "Burning for energy",
                "value": 11
              },
              {
                "label": "Composting",
                "value": 6
              },
              {
                "label": "Other",
                "value": 3
              }
            ]
          },
          {
            "label": "2025",
            "slices": [
              {
                "label": "Landfill",
                "value": 21
              },
              {
                "label": "Recycling",
                "value": 37
              },
              {
                "label": "Burning for energy",
                "value": 22
              },
              {
                "label": "Composting",
                "value": 17
              },
              {
                "label": "Other",
                "value": 3
              }
            ]
          }
        ]
      }
    },
    {
      "taskNumber": 2,
      "type": "essay",
      "essayType": "problem_solution",
      "promptText": "Write about the following topic:\n\nIn many cities around the world, young people are finding it more and more difficult to afford somewhere to live.\n\nWhat are the causes of this problem, and what measures could be taken to solve it?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
    }
  ]
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Writing Mock Test 4
-- Source: content/tests/writing-mock-4.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'b2222222-2222-2222-2222-222222222225',
  'Academic Writing Mock Test 4',
  'full_mock',
  'writing',
  true,
  NULL,
  $_JSON_${
  "tasks": [
    {
      "taskNumber": 1,
      "type": "table",
      "promptText": "The table below shows the average number of minutes per day that people in four age groups in one country spent on five activities in 2023.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
      "visual": {
        "kind": "table",
        "title": "Average time spent on activities (minutes per day), 2023",
        "columns": [
          "Activity",
          "16–24",
          "25–44",
          "45–64",
          "65 and over"
        ],
        "rows": [
          [
            "Paid work",
            "190",
            "310",
            "285",
            "25"
          ],
          [
            "Housework",
            "45",
            "110",
            "125",
            "150"
          ],
          [
            "Watching TV",
            "70",
            "95",
            "140",
            "230"
          ],
          [
            "Using social media",
            "165",
            "85",
            "45",
            "15"
          ],
          [
            "Exercise",
            "40",
            "25",
            "30",
            "35"
          ]
        ]
      }
    },
    {
      "taskNumber": 2,
      "type": "essay",
      "essayType": "advantages_disadvantages",
      "promptText": "Write about the following topic:\n\nMore and more people now work from home for some or all of the week instead of travelling to an office.\n\nDo the advantages of this development outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
    }
  ]
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Writing Mock Test 5
-- Source: content/tests/writing-mock-5.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'b2222222-2222-2222-2222-222222222226',
  'Academic Writing Mock Test 5',
  'full_mock',
  'writing',
  true,
  NULL,
  $_JSON_${
  "tasks": [
    {
      "taskNumber": 1,
      "type": "bar_chart",
      "promptText": "The chart below shows the percentage of adults in five age groups in one country who said they had read at least one book for pleasure in the previous year, in 2004 and 2024.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.",
      "visual": {
        "kind": "bar",
        "horizontal": true,
        "title": "Adults who read at least one book for pleasure in the previous year",
        "unit": "%",
        "max": 80,
        "categories": [
          "18–24",
          "25–34",
          "35–49",
          "50–64",
          "65 and over"
        ],
        "series": [
          {
            "name": "2004",
            "values": [
              61,
              58,
              63,
              66,
              70
            ]
          },
          {
            "name": "2024",
            "values": [
              48,
              51,
              55,
              62,
              68
            ]
          }
        ]
      }
    },
    {
      "taskNumber": 2,
      "type": "essay",
      "essayType": "two_part",
      "promptText": "Write about the following topic:\n\nNowadays, many people choose to buy second-hand clothes instead of new ones.\n\nWhy is this happening? Is it a positive or negative development?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words."
    }
  ]
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Speaking Mock Test 1
-- Source: content/tests/speaking-mock-1.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'd4444444-4444-4444-4444-444444444444',
  'Academic Speaking Mock Test 1',
  'full_mock',
  'speaking',
  false,
  NULL,
  $_JSON_${
  "part1": {
    "frames": [
      {
        "topic": "Work or studies",
        "lead": "Let's talk about what you do.",
        "questions": [
          "Do you work or are you a student?",
          "What do you like most about your work or studies?",
          "Is there anything you find difficult about it?",
          "Do you think you will do the same kind of work in the future?"
        ]
      },
      {
        "topic": "Mornings",
        "questions": [
          "Do you usually get up early?",
          "What's the first thing you do in the morning?",
          "Are your mornings at the weekend different from your weekday mornings?",
          "Would you like to change anything about your mornings? Why?"
        ]
      },
      {
        "topic": "Rain",
        "questions": [
          "How often does it rain where you live?",
          "Do you like rainy days? Why or why not?",
          "What do people in your country usually do when it rains?",
          "Has the weather where you live changed since you were a child?"
        ]
      }
    ]
  },
  "part2": {
    "topic": "decisions",
    "cueCard": {
      "title": "Describe a difficult decision that you made.",
      "prompts": [
        "what the decision was",
        "when you had to make it",
        "what choices you had",
        "and explain why the decision was difficult."
      ]
    },
    "roundingOff": [
      "Are you happy with the decision now?"
    ]
  },
  "part3": {
    "topic": "decisions",
    "themes": [
      {
        "topic": "Decisions young people make",
        "questions": [
          {
            "text": "What important decisions do young people in your country have to make?",
            "followUps": [
              "Who should help them to make these decisions?"
            ]
          },
          {
            "text": "Do young people today have more choices than their parents did?",
            "followUps": [
              "Is having more choice always a good thing?"
            ]
          }
        ]
      },
      {
        "topic": "Making decisions at work",
        "questions": [
          {
            "text": "Is it better for important decisions at work to be made by one person or by a group?"
          },
          {
            "text": "What qualities does a person need to make good decisions?",
            "followUps": [
              "Can these qualities be learned?"
            ]
          }
        ]
      }
    ]
  }
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;

-- Academic Speaking Mock Test 2
-- Source: content/tests/speaking-mock-2.json
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  'd4444444-4444-4444-4444-444444444445',
  'Academic Speaking Mock Test 2',
  'full_mock',
  'speaking',
  true,
  NULL,
  $_JSON_${
  "part1": {
    "frames": [
      {
        "topic": "Where you live",
        "lead": "Let's talk about where you live.",
        "questions": [
          "Do you live in a house or an apartment?",
          "What do you like about the area where you live?",
          "Is there anything you would like to change about your area?",
          "Do you think you will live there for a long time?"
        ]
      },
      {
        "topic": "Music",
        "questions": [
          "How often do you listen to music?",
          "What kind of music did you like when you were a child?",
          "Do you prefer listening to music alone or with other people?",
          "Have you ever learned to play a musical instrument?"
        ]
      },
      {
        "topic": "Gifts",
        "questions": [
          "How often do you buy gifts for other people?",
          "What kind of gifts do you like to receive?",
          "Is it difficult to choose a gift for someone? Why?",
          "Do people in your country usually give gifts on special occasions?"
        ]
      }
    ]
  },
  "part2": {
    "topic": "places to visit",
    "cueCard": {
      "title": "Describe a place in your country that you would like to visit.",
      "prompts": [
        "where it is",
        "how you know about it",
        "what you would like to do there",
        "and explain why you would like to visit this place."
      ]
    },
    "roundingOff": [
      "Do many people in your country visit this place?"
    ]
  },
  "part3": {
    "topic": "travel and tourism",
    "themes": [
      {
        "topic": "Why people travel",
        "questions": [
          {
            "text": "Why do people like to visit new places?",
            "followUps": [
              "Do people travel for the same reasons as in the past?"
            ]
          },
          {
            "text": "What effects can tourism have on the people who live in a popular area?"
          }
        ]
      },
      {
        "topic": "Protecting places",
        "questions": [
          {
            "text": "Should popular tourist sites limit the number of visitors?",
            "followUps": [
              "How could that be done fairly?"
            ]
          },
          {
            "text": "Who should pay to look after historic buildings: the government or the people who visit them?"
          }
        ]
      }
    ]
  }
}$_JSON_$::jsonb,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;
