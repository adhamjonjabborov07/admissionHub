# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> UniPath Smoke, Latency & Responsive Visual E2E >> Admin login, end-to-end university update, and users management
- Location: e2e\smoke.spec.ts:150:3

# Error details

```
Error: expect(received).toBeTruthy()

Received: false
```

# Page snapshot

```yaml
- generic [active] [ref=f5e1]:
  - link "Skip to content" [ref=f5e2] [cursor=pointer]:
    - /url: "#main-content"
  - banner [ref=f5e3]:
    - generic [ref=f5e4]:
      - generic [ref=f5e5]:
        - link "UniPath logo UniPath" [ref=f5e6] [cursor=pointer]:
          - /url: /
          - img "UniPath logo" [ref=f5e7]
          - generic [ref=f5e8]: UniPath
        - navigation "Main navigation" [ref=f5e9]:
          - link "Universitetlar" [ref=f5e10] [cursor=pointer]:
            - /url: /universities
          - link "Yo‘nalishlar" [ref=f5e11] [cursor=pointer]:
            - /url: /majors
          - link "Xarita" [ref=f5e12] [cursor=pointer]:
            - /url: /map
          - link "Kalkulyator" [ref=f5e13] [cursor=pointer]:
            - /url: /calculator
          - link "Solishtirish" [ref=f5e14] [cursor=pointer]:
            - /url: /compare
          - link "Saqlanganlar" [ref=f5e15] [cursor=pointer]:
            - /url: /saved
          - link "Profil" [ref=f5e16] [cursor=pointer]:
            - /url: /profile
          - link "Admin" [ref=f5e17] [cursor=pointer]:
            - /url: /admin
      - generic [ref=f5e21]:
        - button "Search (Cmd/Ctrl+K)" [ref=f5e22] [cursor=pointer]:
          - generic [ref=f5e26]: ⌘K
        - group "Language switcher" [ref=f5e27]:
          - button "UZ" [pressed] [ref=f5e31] [cursor=pointer]
          - button "RU" [ref=f5e32] [cursor=pointer]
          - button "EN" [ref=f5e33] [cursor=pointer]
        - button "Switch to dark theme" [ref=f5e34] [cursor=pointer]
        - button "Chiqish" [ref=f5e38] [cursor=pointer]
  - main [ref=f5e42]:
    - generic [ref=f5e43]:
      - generic [ref=f5e44]:
        - generic [ref=f5e50]:
          - generic [ref=f5e51]: UniPath Admin
          - generic [ref=f5e52]: admin@unipath.uz
        - navigation [ref=f5e53]:
          - link "Overview" [ref=f5e54] [cursor=pointer]:
            - /url: /admin
          - link "Universities" [ref=f5e60] [cursor=pointer]:
            - /url: /admin/universities
          - link "Reviews" [ref=f5e64] [cursor=pointer]:
            - /url: /admin/reviews
          - link "Essays" [ref=f5e67] [cursor=pointer]:
            - /url: /admin/essays
          - link "Media" [ref=f5e71] [cursor=pointer]:
            - /url: /admin/media
          - link "Reports" [ref=f5e76] [cursor=pointer]:
            - /url: /admin/reports
          - link "Users" [ref=f5e79] [cursor=pointer]:
            - /url: /admin/users
      - generic [ref=f5e85]:
        - generic [ref=f5e86]:
          - paragraph [ref=f5e87]: Rights-Safe Media
          - heading "Campus Photos & Licenses (48)" [level=1] [ref=f5e88]
        - generic [ref=f5e89]:
          - heading "Upload a licensed photo for review" [level=2] [ref=f5e90]
          - generic [ref=f5e91]:
            - generic [ref=f5e92]:
              - generic [ref=f5e93]: University
              - combobox [ref=f5e94]:
                - option "Westminster International University in Tashkent (WIUT)" [selected]
                - option "Zhejiang University (ZJU)"
                - option "Yonsei University (incl. UIC)"
                - option "Yale University"
                - option "Webster University Tashkent"
                - option "University of Technology Sydney (UTS)"
                - option "The University of Texas at Austin"
                - option "Uppsala University"
                - option "University of Pennsylvania (UPenn)"
                - option "UNSW Sydney"
                - option "University of Zurich (UZH)"
                - option "The University of Western Australia (UWA)"
                - option "University of Washington (Seattle)"
                - option "The University of Warwick"
                - option "University of Toronto"
                - option "The University of Tokyo (UTokyo)"
                - option "The University of Sydney"
                - option "University of Southampton"
                - option "The University of Sheffield"
                - option "The University of Queensland (UQ)"
                - option "University of Oxford"
                - option "University of Nottingham"
                - option "University of Michigan-Ann Arbor"
                - option "The University of Melbourne"
                - option "The University of Manchester"
                - option "University of Leeds"
                - option "University of Glasgow"
                - option "The University of Edinburgh"
                - option "University of Debrecen"
                - option "University of Cambridge"
                - option "University of Buenos Aires (UBA)"
                - option "University of Bristol"
                - option "University of Birmingham"
                - option "The University of Auckland"
                - option "University of Amsterdam (UvA)"
                - option "University of Alberta"
                - option "Universiti Malaya (UM)"
                - option "Université Paris-Saclay"
                - option "University of Illinois Urbana-Champaign (UIUC)"
                - option "University of California, Los Angeles (UCLA)"
                - option "University College London (UCL)"
                - option "University of Chicago"
                - option "University of California, San Diego (UCSD)"
                - option "University of California, Berkeley (UC Berkeley)"
                - option "The University of British Columbia (UBC)"
                - option "Turin Polytechnic University in Tashkent (TTPU)"
                - option "Tashkent University of Information Technologies (TUIT)"
                - option "Technical University of Munich (TUM)"
                - option "Delft University of Technology (TU Delft)"
                - option "Tsinghua University"
                - option "Trinity College Dublin"
                - option "Stanford University"
                - option "Sorbonne University"
                - option "Shanghai Jiao Tong University (SJTU)"
                - option "Seoul National University (SNU)"
                - option "Institute of Science Tokyo (Science Tokyo)"
                - option "Sabancı University"
                - option "Purdue University (West Lafayette)"
                - option "Université PSL (Paris Sciences & Lettres)"
                - option "Princeton University"
                - option "Politecnico di Milano"
                - option "Pennsylvania State University (Penn State)"
                - option "Peking University (PKU)"
                - option "University of Osaka (Osaka University)"
                - option "New York University (NYU)"
                - option "NYU Abu Dhabi"
                - option "National University of Uzbekistan (NUUz)"
                - option "National University of Singapore (NUS)"
                - option "Nanyang Technological University (NTU Singapore)"
                - option "Northwestern University"
                - option "New Uzbekistan University"
                - option "Nazarbayev University (NU)"
                - option "National Taiwan University (NTU)"
                - option "Monash University"
                - option "Massachusetts Institute of Technology (MIT)"
                - option "McGill University"
                - option "Lund University"
                - option "London School of Economics and Political Science (LSE)"
                - option "Ludwig-Maximilians-Universität München (LMU)"
                - option "Kyoto University"
                - option "KU Leuven"
                - option "KTH Royal Institute of Technology"
                - option "Korea University"
                - option "Karlsruhe Institute of Technology (KIT)"
                - option "King's College London (KCL)"
                - option "Khalifa University"
                - option "King Fahd University of Petroleum & Minerals (KFUPM)"
                - option "KAIST (Korea Advanced Institute of Science & Technology)"
                - option "Johns Hopkins University"
                - option "Institut Polytechnique de Paris (IP Paris)"
                - option "Inha University in Tashkent (IUT)"
                - option "Imperial College London"
                - option "HSE University"
                - option "The Hong Kong University of Science and Technology (HKUST)"
                - option "The University of Hong Kong (HKU)"
                - option "The Hong Kong Polytechnic University (PolyU)"
                - option "Heidelberg University"
                - option "Harvard University"
                - option "Fudan University"
                - option "Freie Universität Berlin"
                - option "ETH Zurich"
                - option "EPFL (École Polytechnique Fédérale de Lausanne)"
                - option "Durham University"
                - option "Duke University"
                - option "The Chinese University of Hong Kong (CUHK)"
                - option "Cornell University"
                - option "Columbia University"
                - option "City University of Hong Kong (CityUHK)"
                - option "Central Asian University"
                - option "Carnegie Mellon University (CMU)"
                - option "California Institute of Technology (Caltech)"
                - option "Brown University"
                - option "Boston University (BU)"
                - option "Bilkent University"
                - option "Australian National University (ANU)"
                - option "Adelaide University"
            - generic [ref=f5e95]:
              - generic [ref=f5e96]: Image File
              - button "Choose File" [ref=f5e97]
            - generic [ref=f5e98]:
              - generic [ref=f5e99]: Alt Text (UZ)
              - textbox "MIT asosiy kampus binosi" [ref=f5e100]
            - generic [ref=f5e101]:
              - generic [ref=f5e102]: Source URL (Wikimedia / Press kit)
              - textbox "https://commons.wikimedia.org/wiki/File:..." [ref=f5e103]
            - generic [ref=f5e104]:
              - text: Photo title
              - textbox "Photo title" [ref=f5e105]
            - generic [ref=f5e106]:
              - text: Alt text (RU)
              - textbox "Alt text (RU)" [ref=f5e107]
            - generic [ref=f5e108]:
              - text: Alt text (EN)
              - textbox "Alt text (EN)" [ref=f5e109]
            - generic [ref=f5e110]:
              - text: Reuse permission for press-kit or personal uploads
              - textbox "Reuse permission for press-kit or personal uploads" [ref=f5e111]
            - generic [ref=f5e112]:
              - generic [ref=f5e113]: License Name
              - textbox "CC0 / CC BY 4.0 / CC BY-SA 4.0 / Official press kit" [ref=f5e114]: CC BY-SA 4.0
            - generic [ref=f5e115]:
              - generic [ref=f5e116]: License URL
              - textbox [ref=f5e117]: https://creativecommons.org/licenses/by-sa/4.0/
            - generic [ref=f5e118]:
              - generic [ref=f5e119]: Author / Credit
              - textbox "Wikimedia Commons contributor / University Press Office" [ref=f5e120]
            - button "Queue photo" [ref=f5e122] [cursor=pointer]
        - generic [ref=f5e126]:
          - text: Review status
          - combobox "Review status" [ref=f5e127]:
            - option "Pending review" [selected]
            - option "Approved"
            - option "Hidden or rejected"
            - option "All photos"
        - generic [ref=f5e128]:
          - generic [ref=f5e129]:
            - generic [ref=f5e130]:
              - img "Kampus hududi — Alberta Universiteti (University of Alberta)" [ref=f5e132]
              - generic [ref=f5e133]:
                - link "University of Alberta" [ref=f5e134] [cursor=pointer]:
                  - /url: /universities/university-of-alberta?tab=gallery
                - generic [ref=f5e135]: PENDING
              - paragraph [ref=f5e136]:
                - text: Mack Male from Edmonton, AB, Canada ·
                - link "CC BY-SA 2.0" [ref=f5e137] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/2.0
              - link "Green & Gold Community Garden (28734748355)" [ref=f5e138] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Green_%26_Gold_Community_Garden_(28734748355).jpg
            - generic [ref=f5e139]:
              - button "Approve" [ref=f5e140] [cursor=pointer]
              - button "Reject" [ref=f5e144] [cursor=pointer]
            - group [ref=f5e150]:
              - generic "Edit photo description" [ref=f5e151] [cursor=pointer]
          - generic [ref=f5e152]:
            - generic [ref=f5e153]:
              - img "Kampus binosi — Alberta Universiteti (University of Alberta)" [ref=f5e155]
              - generic [ref=f5e156]:
                - link "University of Alberta" [ref=f5e157] [cursor=pointer]:
                  - /url: /universities/university-of-alberta?tab=gallery
                - generic [ref=f5e158]: PENDING
              - paragraph [ref=f5e159]:
                - text: Chris Woodrich ·
                - link "CC BY-SA 4.0" [ref=f5e160] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Unidentified sculpture, University of Alberta Campus outside Lister Hall, Edmonton, Alberta, 2026-09-26" [ref=f5e161] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Unidentified_sculpture,_University_of_Alberta_Campus_outside_Lister_Hall,_Edmonton,_Alberta,_2026-09-26.jpg
            - generic [ref=f5e162]:
              - button "Approve" [ref=f5e163] [cursor=pointer]
              - button "Reject" [ref=f5e167] [cursor=pointer]
            - group [ref=f5e173]:
              - generic "Edit photo description" [ref=f5e174] [cursor=pointer]
          - generic [ref=f5e175]:
            - generic [ref=f5e176]:
              - img "Kampus surati — Malaya Universiteti (Universiti Malaya)" [ref=f5e178]
              - generic [ref=f5e179]:
                - link "Universiti Malaya (UM)" [ref=f5e180] [cursor=pointer]:
                  - /url: /universities/universiti-malaya?tab=gallery
                - generic [ref=f5e181]: PENDING
              - paragraph [ref=f5e182]:
                - text: Mahani Mohamad ·
                - link "CC BY-SA 2.0" [ref=f5e183] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/2.0
              - link "Universiti Darul Iman Malaysia - final exam" [ref=f5e184] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Universiti_Darul_Iman_Malaysia_-_final_exam.jpg
            - generic [ref=f5e185]:
              - button "Approve" [ref=f5e186] [cursor=pointer]
              - button "Reject" [ref=f5e190] [cursor=pointer]
            - group [ref=f5e196]:
              - generic "Edit photo description" [ref=f5e197] [cursor=pointer]
          - generic [ref=f5e198]:
            - generic [ref=f5e199]:
              - img "Kampus binosi — Malaya Universiteti (Universiti Malaya)" [ref=f5e201]
              - generic [ref=f5e202]:
                - link "Universiti Malaya (UM)" [ref=f5e203] [cursor=pointer]:
                  - /url: /universities/universiti-malaya?tab=gallery
                - generic [ref=f5e204]: PENDING
              - paragraph [ref=f5e205]:
                - text: "*angys* ·"
                - link "CC BY-SA 4.0" [ref=f5e206] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Bangunan Cyberview 23 Universiti Malaya Cyberjaya Campus main entrance (250423)" [ref=f5e207] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Bangunan_Cyberview_23_Universiti_Malaya_Cyberjaya_Campus_main_entrance_(250423).jpg
            - generic [ref=f5e208]:
              - button "Approve" [ref=f5e209] [cursor=pointer]
              - button "Reject" [ref=f5e213] [cursor=pointer]
            - group [ref=f5e219]:
              - generic "Edit photo description" [ref=f5e220] [cursor=pointer]
          - generic [ref=f5e221]:
            - generic [ref=f5e222]:
              - img "Kampus surati — Parij-Sakle Universiteti (Université Paris-Saclay)" [ref=f5e224]
              - generic [ref=f5e225]:
                - link "Université Paris-Saclay" [ref=f5e226] [cursor=pointer]:
                  - /url: /universities/universite-paris-saclay?tab=gallery
                - generic [ref=f5e227]: PENDING
              - paragraph [ref=f5e228]:
                - text: Chabe01 ·
                - link "CC BY-SA 4.0" [ref=f5e229] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Campus Vallée Université Paris Saclay - Orsay (FR91) - 2026-01-17 - 1" [ref=f5e230] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Campus_Vall%C3%A9e_Universit%C3%A9_Paris_Saclay_-_Orsay_(FR91)_-_2026-01-17_-_1.jpg
            - generic [ref=f5e231]:
              - button "Approve" [ref=f5e232] [cursor=pointer]
              - button "Reject" [ref=f5e236] [cursor=pointer]
            - group [ref=f5e242]:
              - generic "Edit photo description" [ref=f5e243] [cursor=pointer]
          - generic [ref=f5e244]:
            - generic [ref=f5e245]:
              - img "Kampus surati — Parij-Sakle Universiteti (Université Paris-Saclay)" [ref=f5e247]
              - generic [ref=f5e248]:
                - link "Université Paris-Saclay" [ref=f5e249] [cursor=pointer]:
                  - /url: /universities/universite-paris-saclay?tab=gallery
                - generic [ref=f5e250]: PENDING
              - paragraph [ref=f5e251]:
                - text: Chabe01 ·
                - link "CC BY-SA 4.0" [ref=f5e252] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Bâtiment 102 Campus Vallée Université Paris Saclay - Orsay (FR91) - 2026-01-17 - 1" [ref=f5e253] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:B%C3%A2timent_102_Campus_Vall%C3%A9e_Universit%C3%A9_Paris_Saclay_-_Orsay_(FR91)_-_2026-01-17_-_1.jpg
            - generic [ref=f5e254]:
              - button "Approve" [ref=f5e255] [cursor=pointer]
              - button "Reject" [ref=f5e259] [cursor=pointer]
            - group [ref=f5e265]:
              - generic "Edit photo description" [ref=f5e266] [cursor=pointer]
          - generic [ref=f5e267]:
            - generic [ref=f5e268]:
              - img "Kampus kutubxonasi — Illinoys Universiteti Urbana-Shampeyn (UIUC)" [ref=f5e270]
              - generic [ref=f5e271]:
                - link "University of Illinois Urbana-Champaign (UIUC)" [ref=f5e272] [cursor=pointer]:
                  - /url: /universities/uiuc?tab=gallery
                - generic [ref=f5e273]: PENDING
              - paragraph [ref=f5e274]:
                - text: Robert Barthell ·
                - link "CC BY 4.0" [ref=f5e275] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/4.0
              - link "Grainger Library and Campus Instructional Facility (UIUC)" [ref=f5e276] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Grainger_Library_and_Campus_Instructional_Facility_(UIUC).jpg
            - generic [ref=f5e277]:
              - button "Approve" [ref=f5e278] [cursor=pointer]
              - button "Reject" [ref=f5e282] [cursor=pointer]
            - group [ref=f5e288]:
              - generic "Edit photo description" [ref=f5e289] [cursor=pointer]
          - generic [ref=f5e290]:
            - generic [ref=f5e291]:
              - img "Kampus hududi — Illinoys Universiteti Urbana-Shampeyn (UIUC)" [ref=f5e293]
              - generic [ref=f5e294]:
                - link "University of Illinois Urbana-Champaign (UIUC)" [ref=f5e295] [cursor=pointer]:
                  - /url: /universities/uiuc?tab=gallery
                - generic [ref=f5e296]: PENDING
              - paragraph [ref=f5e297]:
                - text: Daniel Schwen ·
                - link "CC BY-SA 4.0" [ref=f5e298] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "UIUC Illini Union and Main Quad" [ref=f5e299] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:UIUC_Illini_Union_and_Main_Quad.jpg
            - generic [ref=f5e300]:
              - button "Approve" [ref=f5e301] [cursor=pointer]
              - button "Reject" [ref=f5e305] [cursor=pointer]
            - group [ref=f5e311]:
              - generic "Edit photo description" [ref=f5e312] [cursor=pointer]
          - generic [ref=f5e313]:
            - generic [ref=f5e314]:
              - img "Kampus hududi — Kaliforniya Universiteti, Los-Anjeles (UCLA)" [ref=f5e316]
              - generic [ref=f5e317]:
                - link "University of California, Los Angeles (UCLA)" [ref=f5e318] [cursor=pointer]:
                  - /url: /universities/ucla?tab=gallery
                - generic [ref=f5e319]: PENDING
              - paragraph [ref=f5e320]:
                - text: LATimes Staff Photographer ·
                - link "CC BY-SA 4.0" [ref=f5e321] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Uclalat 1429 b257 95950CW Know Your City No.78 Memorial fountain and courtyard of Campo de Cahuenga, Calif" [ref=f5e322] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Uclalat_1429_b257_95950CW_Know_Your_City_No.78_Memorial_fountain_and_courtyard_of_Campo_de_Cahuenga,_Calif.jpg
            - generic [ref=f5e323]:
              - button "Approve" [ref=f5e324] [cursor=pointer]
              - button "Reject" [ref=f5e328] [cursor=pointer]
            - group [ref=f5e334]:
              - generic "Edit photo description" [ref=f5e335] [cursor=pointer]
          - generic [ref=f5e336]:
            - generic [ref=f5e337]:
              - img "Kampus binosi — Kaliforniya Universiteti, Los-Anjeles (UCLA)" [ref=f5e339]
              - generic [ref=f5e340]:
                - link "University of California, Los Angeles (UCLA)" [ref=f5e341] [cursor=pointer]:
                  - /url: /universities/ucla?tab=gallery
                - generic [ref=f5e342]: PENDING
              - paragraph [ref=f5e343]:
                - text: Lesmc987 ·
                - link "CC BY-SA 4.0" [ref=f5e344] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Atrium Marion Anderson Hall UCLA" [ref=f5e345] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Atrium_Marion_Anderson_Hall_UCLA.jpg
            - generic [ref=f5e346]:
              - button "Approve" [ref=f5e347] [cursor=pointer]
              - button "Reject" [ref=f5e351] [cursor=pointer]
            - group [ref=f5e357]:
              - generic "Edit photo description" [ref=f5e358] [cursor=pointer]
          - generic [ref=f5e359]:
            - generic [ref=f5e360]:
              - img "Kampus hududi — London Universitet Kolleji (UCL)" [ref=f5e362]
              - generic [ref=f5e363]:
                - link "University College London (UCL)" [ref=f5e364] [cursor=pointer]:
                  - /url: /universities/ucl?tab=gallery
                - generic [ref=f5e365]: PENDING
              - paragraph [ref=f5e366]:
                - text: LondonHistoryatHome ·
                - link "CC BY-SA 4.0" [ref=f5e367] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "University College London courtyard from UCLH floor 13" [ref=f5e368] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:University_College_London_courtyard_from_UCLH_floor_13.jpg
            - generic [ref=f5e369]:
              - button "Approve" [ref=f5e370] [cursor=pointer]
              - button "Reject" [ref=f5e374] [cursor=pointer]
            - group [ref=f5e380]:
              - generic "Edit photo description" [ref=f5e381] [cursor=pointer]
          - generic [ref=f5e382]:
            - generic [ref=f5e383]:
              - img "Kampus binosi — London Universitet Kolleji (UCL)" [ref=f5e385]
              - generic [ref=f5e386]:
                - link "University College London (UCL)" [ref=f5e387] [cursor=pointer]:
                  - /url: /universities/ucl?tab=gallery
                - generic [ref=f5e388]: PENDING
              - paragraph [ref=f5e389]:
                - text: Diliff ·
                - link "CC BY-SA 3.0" [ref=f5e390] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/3.0
              - link "Wilkins Building 1, UCL, London - Diliff" [ref=f5e391] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Wilkins_Building_1,_UCL,_London_-_Diliff.jpg
            - generic [ref=f5e392]:
              - button "Approve" [ref=f5e393] [cursor=pointer]
              - button "Reject" [ref=f5e397] [cursor=pointer]
            - group [ref=f5e403]:
              - generic "Edit photo description" [ref=f5e404] [cursor=pointer]
          - generic [ref=f5e405]:
            - generic [ref=f5e406]:
              - img "Kampus surati — Chikago Universiteti (University of Chicago)" [ref=f5e408]
              - generic [ref=f5e409]:
                - link "University of Chicago" [ref=f5e410] [cursor=pointer]:
                  - /url: /universities/uchicago?tab=gallery
                - generic [ref=f5e411]: PENDING
              - paragraph [ref=f5e412]:
                - text: Quinn Dombrowski from Berkeley, USA ·
                - link "CC BY-SA 2.0" [ref=f5e413] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/2.0
              - link "This sucky university doesn't have ENOUGH GEEKS! (4458324387)" [ref=f5e414] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:This_sucky_university_doesn%27t_have_ENOUGH_GEEKS!_(4458324387).jpg
            - generic [ref=f5e415]:
              - button "Approve" [ref=f5e416] [cursor=pointer]
              - button "Reject" [ref=f5e420] [cursor=pointer]
            - group [ref=f5e426]:
              - generic "Edit photo description" [ref=f5e427] [cursor=pointer]
          - generic [ref=f5e428]:
            - generic [ref=f5e429]:
              - img "Kampus binosi — Chikago Universiteti (University of Chicago)" [ref=f5e431]
              - generic [ref=f5e432]:
                - link "University of Chicago" [ref=f5e433] [cursor=pointer]:
                  - /url: /universities/uchicago?tab=gallery
                - generic [ref=f5e434]: PENDING
              - paragraph [ref=f5e435]:
                - text: Quinn Dombrowski from Berkeley, USA ·
                - link "CC BY-SA 2.0" [ref=f5e436] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/2.0
              - link "1st women in the tower (4457983750)" [ref=f5e437] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:1st_women_in_the_tower_(4457983750).jpg
            - generic [ref=f5e438]:
              - button "Approve" [ref=f5e439] [cursor=pointer]
              - button "Reject" [ref=f5e443] [cursor=pointer]
            - group [ref=f5e449]:
              - generic "Edit photo description" [ref=f5e450] [cursor=pointer]
          - generic [ref=f5e451]:
            - generic [ref=f5e452]:
              - img "Kampus surati — Kaliforniya Universiteti, Berkli (UC Berkeley)" [ref=f5e454]
              - generic [ref=f5e455]:
                - link "University of California, Berkeley (UC Berkeley)" [ref=f5e456] [cursor=pointer]:
                  - /url: /universities/uc-berkeley?tab=gallery
                - generic [ref=f5e457]: PENDING
              - paragraph [ref=f5e458]:
                - text: 4300streetcar ·
                - link "CC BY 4.0" [ref=f5e459] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/4.0
              - link "UC Berkeley campus and surroundings from Berkeley Hills January 2026" [ref=f5e460] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:UC_Berkeley_campus_and_surroundings_from_Berkeley_Hills_January_2026.jpg
            - generic [ref=f5e461]:
              - button "Approve" [ref=f5e462] [cursor=pointer]
              - button "Reject" [ref=f5e466] [cursor=pointer]
            - group [ref=f5e472]:
              - generic "Edit photo description" [ref=f5e473] [cursor=pointer]
          - generic [ref=f5e474]:
            - generic [ref=f5e475]:
              - img "Kampus hududi — Kaliforniya Universiteti, Berkli (UC Berkeley)" [ref=f5e477]
              - generic [ref=f5e478]:
                - link "University of California, Berkeley (UC Berkeley)" [ref=f5e479] [cursor=pointer]:
                  - /url: /universities/uc-berkeley?tab=gallery
                - generic [ref=f5e480]: PENDING
              - paragraph [ref=f5e481]:
                - text: Jjgphillips ·
                - link "CC BY-SA 4.0" [ref=f5e482] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "FPF Courtyard" [ref=f5e483] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:FPF_Courtyard.jpg
            - generic [ref=f5e484]:
              - button "Approve" [ref=f5e485] [cursor=pointer]
              - button "Reject" [ref=f5e489] [cursor=pointer]
            - group [ref=f5e495]:
              - generic "Edit photo description" [ref=f5e496] [cursor=pointer]
          - generic [ref=f5e497]:
            - generic [ref=f5e498]:
              - img "Kampus surati — Britaniya Kolumbiyasi Universiteti (UBC)" [ref=f5e500]
              - generic [ref=f5e501]:
                - link "The University of British Columbia (UBC)" [ref=f5e502] [cursor=pointer]:
                  - /url: /universities/ubc?tab=gallery
                - generic [ref=f5e503]: PENDING
              - paragraph [ref=f5e504]:
                - text: Takipoint123 ·
                - link "CC BY-SA 4.0" [ref=f5e505] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "UBC Campus Encampment" [ref=f5e506] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:UBC_Campus_Encampment.jpg
            - generic [ref=f5e507]:
              - button "Approve" [ref=f5e508] [cursor=pointer]
              - button "Reject" [ref=f5e512] [cursor=pointer]
            - group [ref=f5e518]:
              - generic "Edit photo description" [ref=f5e519] [cursor=pointer]
          - generic [ref=f5e520]:
            - generic [ref=f5e521]:
              - img "Kampus binosi — Britaniya Kolumbiyasi Universiteti (UBC)" [ref=f5e523]
              - generic [ref=f5e524]:
                - link "The University of British Columbia (UBC)" [ref=f5e525] [cursor=pointer]:
                  - /url: /universities/ubc?tab=gallery
                - generic [ref=f5e526]: PENDING
              - paragraph [ref=f5e527]:
                - text: Xicotencatl ·
                - link "CC BY-SA 3.0" [ref=f5e528] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/3.0
              - link "UBC Theology Building" [ref=f5e529] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:UBC_Theology_Building.jpg
            - generic [ref=f5e530]:
              - button "Approve" [ref=f5e531] [cursor=pointer]
              - button "Reject" [ref=f5e535] [cursor=pointer]
            - group [ref=f5e541]:
              - generic "Edit photo description" [ref=f5e542] [cursor=pointer]
          - generic [ref=f5e543]:
            - generic [ref=f5e544]:
              - img "Kampus surati — Toshkent Axborot Texnologiyalari Universiteti (TATU)" [ref=f5e546]
              - generic [ref=f5e547]:
                - link "Tashkent University of Information Technologies (TUIT)" [ref=f5e548] [cursor=pointer]:
                  - /url: /universities/tuit?tab=gallery
                - generic [ref=f5e549]: PENDING
              - paragraph [ref=f5e550]:
                - text: Muzaffar Murodovich ·
                - link "CC BY-SA 4.0" [ref=f5e551] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Toshkent Axborot Texnologiyalari Universiteti" [ref=f5e552] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Toshkent_Axborot_Texnologiyalari_Universiteti.jpg
            - generic [ref=f5e553]:
              - button "Approve" [ref=f5e554] [cursor=pointer]
              - button "Reject" [ref=f5e558] [cursor=pointer]
            - group [ref=f5e564]:
              - generic "Edit photo description" [ref=f5e565] [cursor=pointer]
          - generic [ref=f5e566]:
            - generic [ref=f5e567]:
              - img "Kampus surati — Toshkent Axborot Texnologiyalari Universiteti (TATU)" [ref=f5e569]
              - generic [ref=f5e570]:
                - link "Tashkent University of Information Technologies (TUIT)" [ref=f5e571] [cursor=pointer]:
                  - /url: /universities/tuit?tab=gallery
                - generic [ref=f5e572]: PENDING
              - paragraph [ref=f5e573]:
                - text: Humoyun Mehridinov ·
                - link "CC BY-SA 4.0" [ref=f5e574] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Toshkent Axborot Texnologiyalari Universiteti binosi 04" [ref=f5e575] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Toshkent_Axborot_Texnologiyalari_Universiteti_binosi_04.jpg
            - generic [ref=f5e576]:
              - button "Approve" [ref=f5e577] [cursor=pointer]
              - button "Reject" [ref=f5e581] [cursor=pointer]
            - group [ref=f5e587]:
              - generic "Edit photo description" [ref=f5e588] [cursor=pointer]
          - generic [ref=f5e589]:
            - generic [ref=f5e590]:
              - img "Kampusning yuqoridan ko‘rinishi — Myunxen Texnika Universiteti (TUM)" [ref=f5e592]
              - generic [ref=f5e593]:
                - link "Technical University of Munich (TUM)" [ref=f5e594] [cursor=pointer]:
                  - /url: /universities/tu-munich?tab=gallery
                - generic [ref=f5e595]: PENDING
              - paragraph [ref=f5e596]:
                - text: ESO ·
                - link "CC BY 4.0" [ref=f5e597] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/4.0
              - link "Aerial view of ESO Headquarters (150828003-cc)" [ref=f5e598] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Aerial_view_of_ESO_Headquarters_(150828003-cc).jpg
            - generic [ref=f5e599]:
              - button "Approve" [ref=f5e600] [cursor=pointer]
              - button "Reject" [ref=f5e604] [cursor=pointer]
            - group [ref=f5e610]:
              - generic "Edit photo description" [ref=f5e611] [cursor=pointer]
          - generic [ref=f5e612]:
            - generic [ref=f5e613]:
              - img "Kampus surati — Myunxen Texnika Universiteti (TUM)" [ref=f5e615]
              - generic [ref=f5e616]:
                - link "Technical University of Munich (TUM)" [ref=f5e617] [cursor=pointer]:
                  - /url: /universities/tu-munich?tab=gallery
                - generic [ref=f5e618]: PENDING
              - paragraph [ref=f5e619]:
                - text: ESO ·
                - link "CC BY 4.0" [ref=f5e620] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/4.0
              - link "A view of the Garching research campus (170818035-cc)" [ref=f5e621] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:A_view_of_the_Garching_research_campus_(170818035-cc).jpg
            - generic [ref=f5e622]:
              - button "Approve" [ref=f5e623] [cursor=pointer]
              - button "Reject" [ref=f5e627] [cursor=pointer]
            - group [ref=f5e633]:
              - generic "Edit photo description" [ref=f5e634] [cursor=pointer]
          - generic [ref=f5e635]:
            - generic [ref=f5e636]:
              - img "Kampus kutubxonasi — Delft Texnologiya Universiteti (TU Delft)" [ref=f5e638]
              - generic [ref=f5e639]:
                - link "Delft University of Technology (TU Delft)" [ref=f5e640] [cursor=pointer]:
                  - /url: /universities/tu-delft?tab=gallery
                - generic [ref=f5e641]: PENDING
              - paragraph [ref=f5e642]:
                - text: Vera de Kok ·
                - link "CC BY-SA 4.0" [ref=f5e643] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Pro-Palestinian encampment - TU Delft Library 2024" [ref=f5e644] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Pro-Palestinian_encampment_-_TU_Delft_Library_2024.jpg
            - generic [ref=f5e645]:
              - button "Approve" [ref=f5e646] [cursor=pointer]
              - button "Reject" [ref=f5e650] [cursor=pointer]
            - group [ref=f5e656]:
              - generic "Edit photo description" [ref=f5e657] [cursor=pointer]
          - generic [ref=f5e658]:
            - generic [ref=f5e659]:
              - img "Kampus binosi — Delft Texnologiya Universiteti (TU Delft)" [ref=f5e661]
              - generic [ref=f5e662]:
                - link "Delft University of Technology (TU Delft)" [ref=f5e663] [cursor=pointer]:
                  - /url: /universities/tu-delft?tab=gallery
                - generic [ref=f5e664]: PENDING
              - paragraph [ref=f5e665]:
                - text: Ymblanter ·
                - link "CC BY-SA 4.0" [ref=f5e666] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Delft University of Technology SW2 building low part" [ref=f5e667] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Delft_University_of_Technology_SW2_building_low_part.jpg
            - generic [ref=f5e668]:
              - button "Approve" [ref=f5e669] [cursor=pointer]
              - button "Reject" [ref=f5e673] [cursor=pointer]
            - group [ref=f5e679]:
              - generic "Edit photo description" [ref=f5e680] [cursor=pointer]
          - generic [ref=f5e681]:
            - generic [ref=f5e682]:
              - img "Kampus surati — Sinuxa Universiteti (Tsinghua University)" [ref=f5e684]
              - generic [ref=f5e685]:
                - link "Tsinghua University" [ref=f5e686] [cursor=pointer]:
                  - /url: /universities/tsinghua-university?tab=gallery
                - generic [ref=f5e687]: PENDING
              - paragraph [ref=f5e688]:
                - text: Costi ·
                - link "CC BY 2.0" [ref=f5e689] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/2.0
              - link "Tsinghua University campus 1" [ref=f5e690] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Tsinghua_University_campus_1.jpg
            - generic [ref=f5e691]:
              - button "Approve" [ref=f5e692] [cursor=pointer]
              - button "Reject" [ref=f5e696] [cursor=pointer]
            - group [ref=f5e702]:
              - generic "Edit photo description" [ref=f5e703] [cursor=pointer]
          - generic [ref=f5e704]:
            - generic [ref=f5e705]:
              - img "Kampus binosi — Sinuxa Universiteti (Tsinghua University)" [ref=f5e707]
              - generic [ref=f5e708]:
                - link "Tsinghua University" [ref=f5e709] [cursor=pointer]:
                  - /url: /universities/tsinghua-university?tab=gallery
                - generic [ref=f5e710]: PENDING
              - paragraph [ref=f5e711]:
                - text: Jörg Plickat ·
                - link "CC BY-SA 3.0" [ref=f5e712] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/3.0
              - link "JORG-PLICKAT GATE OF THE WINDS 2012 TSINGHUA CAMPUS BEIJING" [ref=f5e713] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:JORG-PLICKAT_GATE_OF_THE_WINDS_2012_TSINGHUA_CAMPUS_BEIJING.JPG
            - generic [ref=f5e714]:
              - button "Approve" [ref=f5e715] [cursor=pointer]
              - button "Reject" [ref=f5e719] [cursor=pointer]
            - group [ref=f5e725]:
              - generic "Edit photo description" [ref=f5e726] [cursor=pointer]
          - generic [ref=f5e727]:
            - generic [ref=f5e728]:
              - img "Kampus surati — Triniti Kollej Dublin (Trinity College Dublin)" [ref=f5e730]
              - generic [ref=f5e731]:
                - link "Trinity College Dublin" [ref=f5e732] [cursor=pointer]:
                  - /url: /universities/trinity-college-dublin?tab=gallery
                - generic [ref=f5e733]: PENDING
              - paragraph [ref=f5e734]:
                - text: Smirkybec ·
                - link "CC BY-SA 4.0" [ref=f5e735] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Dublin - Trinity College Dublin - 20171025112825" [ref=f5e736] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Dublin_-_Trinity_College_Dublin_-_20171025112825.jpg
            - generic [ref=f5e737]:
              - button "Approve" [ref=f5e738] [cursor=pointer]
              - button "Reject" [ref=f5e742] [cursor=pointer]
            - group [ref=f5e748]:
              - generic "Edit photo description" [ref=f5e749] [cursor=pointer]
          - generic [ref=f5e750]:
            - generic [ref=f5e751]:
              - img "Kampus surati — Triniti Kollej Dublin (Trinity College Dublin)" [ref=f5e753]
              - generic [ref=f5e754]:
                - link "Trinity College Dublin" [ref=f5e755] [cursor=pointer]:
                  - /url: /universities/trinity-college-dublin?tab=gallery
                - generic [ref=f5e756]: PENDING
              - paragraph [ref=f5e757]:
                - text: Dieglop ·
                - link "CC BY-SA 4.0" [ref=f5e758] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Dublin - Trinity College Dublin - 20211204175408" [ref=f5e759] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Dublin_-_Trinity_College_Dublin_-_20211204175408.jpg
            - generic [ref=f5e760]:
              - button "Approve" [ref=f5e761] [cursor=pointer]
              - button "Reject" [ref=f5e765] [cursor=pointer]
            - group [ref=f5e771]:
              - generic "Edit photo description" [ref=f5e772] [cursor=pointer]
          - generic [ref=f5e773]:
            - generic [ref=f5e774]:
              - img "Kampus kutubxonasi — Stenford Universiteti (Stanford University)" [ref=f5e776]
              - generic [ref=f5e777]:
                - link "Stanford University" [ref=f5e778] [cursor=pointer]:
                  - /url: /universities/stanford-university?tab=gallery
                - generic [ref=f5e779]: PENDING
              - paragraph [ref=f5e780]:
                - text: Frothine ·
                - link "CC BY-SA 4.0" [ref=f5e781] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Beat Cal Banner at Green Library" [ref=f5e782] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Beat_Cal_Banner_at_Green_Library.jpg
            - generic [ref=f5e783]:
              - button "Approve" [ref=f5e784] [cursor=pointer]
              - button "Reject" [ref=f5e788] [cursor=pointer]
            - group [ref=f5e794]:
              - generic "Edit photo description" [ref=f5e795] [cursor=pointer]
          - generic [ref=f5e796]:
            - generic [ref=f5e797]:
              - img "Kampus surati — Seul Milliy Universiteti (SNU)" [ref=f5e799]
              - generic [ref=f5e800]:
                - link "Seoul National University (SNU)" [ref=f5e801] [cursor=pointer]:
                  - /url: /universities/seoul-national-university?tab=gallery
                - generic [ref=f5e802]: PENDING
              - paragraph [ref=f5e803]:
                - text: 고려 ·
                - link "CC BY 4.0" [ref=f5e804] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/4.0
              - link "The 61st Seoul National University student council \"Neil\" is conducting a press conference against the appointment of Cho Kuk, the nominee for justice minister (5)" [ref=f5e805] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:The_61st_Seoul_National_University_student_council_%22Neil%22_is_conducting_a_press_conference_against_the_appointment_of_Cho_Kuk,_the_nominee_for_justice_minister_(5).jpg
            - generic [ref=f5e806]:
              - button "Approve" [ref=f5e807] [cursor=pointer]
              - button "Reject" [ref=f5e811] [cursor=pointer]
            - group [ref=f5e817]:
              - generic "Edit photo description" [ref=f5e818] [cursor=pointer]
          - generic [ref=f5e819]:
            - generic [ref=f5e820]:
              - img "Kampus surati — Seul Milliy Universiteti (SNU)" [ref=f5e822]
              - generic [ref=f5e823]:
                - link "Seoul National University (SNU)" [ref=f5e824] [cursor=pointer]:
                  - /url: /universities/seoul-national-university?tab=gallery
                - generic [ref=f5e825]: PENDING
              - paragraph [ref=f5e826]:
                - text: 고려 ·
                - link "CC BY 4.0" [ref=f5e827] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/4.0
              - link "The 61st Seoul National University student council \"Neil\" is conducting a press conference against the appointment of Cho Kuk, the nominee for justice minister (4)" [ref=f5e828] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:The_61st_Seoul_National_University_student_council_%22Neil%22_is_conducting_a_press_conference_against_the_appointment_of_Cho_Kuk,_the_nominee_for_justice_minister_(4).jpg
            - generic [ref=f5e829]:
              - button "Approve" [ref=f5e830] [cursor=pointer]
              - button "Reject" [ref=f5e834] [cursor=pointer]
            - group [ref=f5e840]:
              - generic "Edit photo description" [ref=f5e841] [cursor=pointer]
          - generic [ref=f5e842]:
            - generic [ref=f5e843]:
              - img "Kampus surati — Osaka Universiteti (University of Osaka)" [ref=f5e845]
              - generic [ref=f5e846]:
                - link "University of Osaka (Osaka University)" [ref=f5e847] [cursor=pointer]:
                  - /url: /universities/osaka-university?tab=gallery
                - generic [ref=f5e848]: PENDING
              - paragraph [ref=f5e849]:
                - text: Ganesh0909 ·
                - link "CC BY-SA 4.0" [ref=f5e850] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Suita campus Osaka" [ref=f5e851] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Suita_campus_Osaka.jpg
            - generic [ref=f5e852]:
              - button "Approve" [ref=f5e853] [cursor=pointer]
              - button "Reject" [ref=f5e857] [cursor=pointer]
            - group [ref=f5e863]:
              - generic "Edit photo description" [ref=f5e864] [cursor=pointer]
          - generic [ref=f5e865]:
            - generic [ref=f5e866]:
              - img "Kampus surati — Nyu-York Universiteti (NYU New York)" [ref=f5e868]
              - generic [ref=f5e869]:
                - link "New York University (NYU)" [ref=f5e870] [cursor=pointer]:
                  - /url: /universities/nyu?tab=gallery
                - generic [ref=f5e871]: PENDING
              - paragraph [ref=f5e872]:
                - text: Paul Sableman ·
                - link "CC BY 2.0" [ref=f5e873] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/2.0
              - link "University Place and 8th (12668379714)" [ref=f5e874] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:University_Place_and_8th_(12668379714).jpg
            - generic [ref=f5e875]:
              - button "Approve" [ref=f5e876] [cursor=pointer]
              - button "Reject" [ref=f5e880] [cursor=pointer]
            - group [ref=f5e886]:
              - generic "Edit photo description" [ref=f5e887] [cursor=pointer]
          - generic [ref=f5e888]:
            - generic [ref=f5e889]:
              - img "Kampus binosi — Nanyang Texnologiya Universiteti (NTU)" [ref=f5e891]
              - generic [ref=f5e892]:
                - link "Nanyang Technological University (NTU Singapore)" [ref=f5e893] [cursor=pointer]:
                  - /url: /universities/ntu-singapore?tab=gallery
                - generic [ref=f5e894]: PENDING
              - paragraph [ref=f5e895]:
                - text: Kenrick95 ·
                - link "CC BY-SA 4.0" [ref=f5e896] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Leaves and lens flares, at NTU Crescent Hall" [ref=f5e897] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Leaves_and_lens_flares,_at_NTU_Crescent_Hall.jpg
            - generic [ref=f5e898]:
              - button "Approve" [ref=f5e899] [cursor=pointer]
              - button "Reject" [ref=f5e903] [cursor=pointer]
            - group [ref=f5e909]:
              - generic "Edit photo description" [ref=f5e910] [cursor=pointer]
          - generic [ref=f5e911]:
            - generic [ref=f5e912]:
              - img "Kampus surati — Nazarboyev Universiteti (NU)" [ref=f5e914]
              - generic [ref=f5e915]:
                - link "Nazarbayev University (NU)" [ref=f5e916] [cursor=pointer]:
                  - /url: /universities/nazarbayev-university?tab=gallery
                - generic [ref=f5e917]: PENDING
              - paragraph [ref=f5e918]:
                - text: Cancillería del Ecuador from Ecuador ·
                - link "CC BY-SA 2.0" [ref=f5e919] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/2.0
              - link "Visita a la Universidad de Nazarbayev (14387778860)" [ref=f5e920] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Visita_a_la_Universidad_de_Nazarbayev_(14387778860).jpg
            - generic [ref=f5e921]:
              - button "Approve" [ref=f5e922] [cursor=pointer]
              - button "Reject" [ref=f5e926] [cursor=pointer]
            - group [ref=f5e932]:
              - generic "Edit photo description" [ref=f5e933] [cursor=pointer]
          - generic [ref=f5e934]:
            - generic [ref=f5e935]:
              - img "Kampus binosi — London Iqtisodiyot va Siyosiy Fanlar Maktabi (LSE)" [ref=f5e937]
              - generic [ref=f5e938]:
                - link "London School of Economics and Political Science (LSE)" [ref=f5e939] [cursor=pointer]:
                  - /url: /universities/lse?tab=gallery
                - generic [ref=f5e940]: PENDING
              - paragraph [ref=f5e941]:
                - text: Matt Brown ·
                - link "CC BY 4.0" [ref=f5e942] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/4.0
              - link "Shopping mural at LSE Old Building 2025-07-16" [ref=f5e943] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Shopping_mural_at_LSE_Old_Building_2025-07-16.jpg
            - generic [ref=f5e944]:
              - button "Approve" [ref=f5e945] [cursor=pointer]
              - button "Reject" [ref=f5e949] [cursor=pointer]
            - group [ref=f5e955]:
              - generic "Edit photo description" [ref=f5e956] [cursor=pointer]
          - generic [ref=f5e957]:
            - generic [ref=f5e958]:
              - img "Kampus surati — Kioto Universiteti (Kyoto University)" [ref=f5e960]
              - generic [ref=f5e961]:
                - link "Kyoto University" [ref=f5e962] [cursor=pointer]:
                  - /url: /universities/kyoto-university?tab=gallery
                - generic [ref=f5e963]: PENDING
              - paragraph [ref=f5e964]:
                - text: Dango2020112 ·
                - link "CC BY-SA 4.0" [ref=f5e965] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Kyoto geidai Sūjin Campus And Nishikyo-Kutsukake Campus" [ref=f5e966] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Kyoto_geidai_S%C5%ABjin_Campus_And_Nishikyo-Kutsukake_Campus.jpg
            - generic [ref=f5e967]:
              - button "Approve" [ref=f5e968] [cursor=pointer]
              - button "Reject" [ref=f5e972] [cursor=pointer]
            - group [ref=f5e978]:
              - generic "Edit photo description" [ref=f5e979] [cursor=pointer]
          - generic [ref=f5e980]:
            - generic [ref=f5e981]:
              - img "Kampus binosi — Yonsei Universiteti (Yonsei University / UIC)" [ref=f5e983]
              - generic [ref=f5e984]:
                - link "Yonsei University (incl. UIC)" [ref=f5e985] [cursor=pointer]:
                  - /url: /universities/yonsei-university?tab=gallery
                - generic [ref=f5e986]: PENDING
              - paragraph [ref=f5e987]:
                - text: 오모군 ·
                - link "CC BY 3.0" [ref=f5e988] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by/3.0
              - link "Tower for Rising Asia at Sugyeongwon" [ref=f5e989] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Tower_for_Rising_Asia_at_Sugyeongwon.jpg
            - generic [ref=f5e990]:
              - button "Approve" [ref=f5e991] [cursor=pointer]
              - button "Reject" [ref=f5e995] [cursor=pointer]
            - group [ref=f5e1001]:
              - generic "Edit photo description" [ref=f5e1002] [cursor=pointer]
          - generic [ref=f5e1003]:
            - generic [ref=f5e1004]:
              - img "Kampus surati — London Iqtisodiyot va Siyosiy Fanlar Maktabi (LSE)" [ref=f5e1006]
              - generic [ref=f5e1007]:
                - link "London School of Economics and Political Science (LSE)" [ref=f5e1008] [cursor=pointer]:
                  - /url: /universities/lse?tab=gallery
                - generic [ref=f5e1009]: PENDING
              - paragraph [ref=f5e1010]:
                - text: LSE SU China Developmet Society ·
                - link "CC BY-SA 4.0" [ref=f5e1011] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Cdf on campus" [ref=f5e1012] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Cdf_on_campus.jpg
            - generic [ref=f5e1013]:
              - button "Approve" [ref=f5e1014] [cursor=pointer]
              - button "Reject" [ref=f5e1018] [cursor=pointer]
            - group [ref=f5e1024]:
              - generic "Edit photo description" [ref=f5e1025] [cursor=pointer]
          - generic [ref=f5e1026]:
            - generic [ref=f5e1027]:
              - img "Kampus binosi — Koreya Universiteti (Korea University)" [ref=f5e1029]
              - generic [ref=f5e1030]:
                - link "Korea University" [ref=f5e1031] [cursor=pointer]:
                  - /url: /universities/korea-university?tab=gallery
                - generic [ref=f5e1032]: PENDING
              - paragraph [ref=f5e1033]:
                - text: Skypost100 ·
                - link "CC BY-SA 4.0" [ref=f5e1034] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Korea University High School Front Gate" [ref=f5e1035] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Korea_University_High_School_Front_Gate.jpg
            - generic [ref=f5e1036]:
              - button "Approve" [ref=f5e1037] [cursor=pointer]
              - button "Reject" [ref=f5e1041] [cursor=pointer]
            - group [ref=f5e1047]:
              - generic "Edit photo description" [ref=f5e1048] [cursor=pointer]
          - generic [ref=f5e1049]:
            - generic [ref=f5e1050]:
              - img "Kampus surati — Karlsrue Texnologiya Instituti (KIT)" [ref=f5e1052]
              - generic [ref=f5e1053]:
                - link "Karlsruhe Institute of Technology (KIT)" [ref=f5e1054] [cursor=pointer]:
                  - /url: /universities/kit-karlsruhe?tab=gallery
                - generic [ref=f5e1055]: PENDING
              - paragraph [ref=f5e1056]:
                - text: Metrophil ·
                - link "CC BY-SA 4.0" [ref=f5e1057] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Zug der Karlsruher Stadtbahn im Bahnhof KIT-Campus Nord 3" [ref=f5e1058] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Zug_der_Karlsruher_Stadtbahn_im_Bahnhof_KIT-Campus_Nord_3.jpg
            - generic [ref=f5e1059]:
              - button "Approve" [ref=f5e1060] [cursor=pointer]
              - button "Reject" [ref=f5e1064] [cursor=pointer]
            - group [ref=f5e1070]:
              - generic "Edit photo description" [ref=f5e1071] [cursor=pointer]
          - generic [ref=f5e1072]:
            - generic [ref=f5e1073]:
              - img "Kampus surati — King's Kolleji London (King's College London)" [ref=f5e1075]
              - generic [ref=f5e1076]:
                - link "King's College London (KCL)" [ref=f5e1077] [cursor=pointer]:
                  - /url: /universities/kings-college-london?tab=gallery
                - generic [ref=f5e1078]: PENDING
              - paragraph [ref=f5e1079]:
                - text: KiloCharlieLima ·
                - link "CC BY-SA 4.0" [ref=f5e1080] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Auto-icon of Virginia Woolf at King's College London" [ref=f5e1081] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Auto-icon_of_Virginia_Woolf_at_King%27s_College_London.jpg
            - generic [ref=f5e1082]:
              - button "Approve" [ref=f5e1083] [cursor=pointer]
              - button "Reject" [ref=f5e1087] [cursor=pointer]
            - group [ref=f5e1093]:
              - generic "Edit photo description" [ref=f5e1094] [cursor=pointer]
          - generic [ref=f5e1095]:
            - generic [ref=f5e1096]:
              - img "Kampus binosi — Jons Xopkins Universiteti (Johns Hopkins University)" [ref=f5e1098]
              - generic [ref=f5e1099]:
                - link "Johns Hopkins University" [ref=f5e1100] [cursor=pointer]:
                  - /url: /universities/johns-hopkins-university?tab=gallery
                - generic [ref=f5e1101]: PENDING
              - paragraph [ref=f5e1102]:
                - text: Tingtingou ·
                - link "CC BY-SA 4.0" [ref=f5e1103] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "East Gate of Johns Hopkins University Homewood Campus (2016, Dec)" [ref=f5e1104] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:East_Gate_of_Johns_Hopkins_University_Homewood_Campus_(2016,_Dec).jpg
            - generic [ref=f5e1105]:
              - button "Approve" [ref=f5e1106] [cursor=pointer]
              - button "Reject" [ref=f5e1110] [cursor=pointer]
            - group [ref=f5e1116]:
              - generic "Edit photo description" [ref=f5e1117] [cursor=pointer]
          - generic [ref=f5e1118]:
            - generic [ref=f5e1119]:
              - img "Kampus surati — Jons Xopkins Universiteti (Johns Hopkins University)" [ref=f5e1121]
              - generic [ref=f5e1122]:
                - link "Johns Hopkins University" [ref=f5e1123] [cursor=pointer]:
                  - /url: /universities/johns-hopkins-university?tab=gallery
                - generic [ref=f5e1124]: PENDING
              - paragraph [ref=f5e1125]:
                - text: Famartin ·
                - link "CC BY-SA 4.0" [ref=f5e1126] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "2016-05-12 18 01 33 View west along Orleans Street (U.S. Route 40) near Broadway at Johns Hopkins Medical Campus in Baltimore City, Maryland" [ref=f5e1127] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:2016-05-12_18_01_33_View_west_along_Orleans_Street_(U.S._Route_40)_near_Broadway_at_Johns_Hopkins_Medical_Campus_in_Baltimore_City,_Maryland.jpg
            - generic [ref=f5e1128]:
              - button "Approve" [ref=f5e1129] [cursor=pointer]
              - button "Reject" [ref=f5e1133] [cursor=pointer]
            - group [ref=f5e1139]:
              - generic "Edit photo description" [ref=f5e1140] [cursor=pointer]
          - generic [ref=f5e1141]:
            - generic [ref=f5e1142]:
              - img "Kampus surati — Parij Politexnika Instituti (IP Paris / École Polytechnique)" [ref=f5e1144]
              - generic [ref=f5e1145]:
                - link "Institut Polytechnique de Paris (IP Paris)" [ref=f5e1146] [cursor=pointer]:
                  - /url: /universities/institut-polytechnique-de-paris?tab=gallery
                - generic [ref=f5e1147]: PENDING
              - paragraph [ref=f5e1148]:
                - text: Ecole polytechnique from Paris ·
                - link "CC BY-SA 2.0" [ref=f5e1149] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/2.0
              - link "Campus de L'Ecole polytechnique (51887883112)" [ref=f5e1150] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Campus_de_L%27Ecole_polytechnique_(51887883112).jpg
            - generic [ref=f5e1151]:
              - button "Approve" [ref=f5e1152] [cursor=pointer]
              - button "Reject" [ref=f5e1156] [cursor=pointer]
            - group [ref=f5e1162]:
              - generic "Edit photo description" [ref=f5e1163] [cursor=pointer]
          - generic [ref=f5e1164]:
            - generic [ref=f5e1165]:
              - img "Kampus surati — Parij Politexnika Instituti (IP Paris / École Polytechnique)" [ref=f5e1167]
              - generic [ref=f5e1168]:
                - link "Institut Polytechnique de Paris (IP Paris)" [ref=f5e1169] [cursor=pointer]:
                  - /url: /universities/institut-polytechnique-de-paris?tab=gallery
                - generic [ref=f5e1170]: PENDING
              - paragraph [ref=f5e1171]:
                - text: Ecole polytechnique from Paris ·
                - link "CC BY-SA 2.0" [ref=f5e1172] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/2.0
              - link "Campus de l'Ecole polytechnique (51434877307)" [ref=f5e1173] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Campus_de_l%27Ecole_polytechnique_(51434877307).jpg
            - generic [ref=f5e1174]:
              - button "Approve" [ref=f5e1175] [cursor=pointer]
              - button "Reject" [ref=f5e1179] [cursor=pointer]
            - group [ref=f5e1185]:
              - generic "Edit photo description" [ref=f5e1186] [cursor=pointer]
          - generic [ref=f5e1187]:
            - generic [ref=f5e1188]:
              - img "Kampus surati — Toshkentdagi Inha Universiteti (IUT)" [ref=f5e1190]
              - generic [ref=f5e1191]:
                - link "Inha University in Tashkent (IUT)" [ref=f5e1192] [cursor=pointer]:
                  - /url: /universities/inha-tashkent?tab=gallery
                - generic [ref=f5e1193]: PENDING
              - paragraph [ref=f5e1194]:
                - text: Carpodacus ·
                - link "CC BY-SA 4.0" [ref=f5e1195] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Master Class in Wikipedia, Inha University in Tashkent, presenting of wikipedian user page" [ref=f5e1196] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Master_Class_in_Wikipedia,_Inha_University_in_Tashkent,_presenting_of_wikipedian_user_page.jpg
            - generic [ref=f5e1197]:
              - button "Approve" [ref=f5e1198] [cursor=pointer]
              - button "Reject" [ref=f5e1202] [cursor=pointer]
            - group [ref=f5e1208]:
              - generic "Edit photo description" [ref=f5e1209] [cursor=pointer]
          - generic [ref=f5e1210]:
            - generic [ref=f5e1211]:
              - img "Kampus binosi — Gonkong Fan va Texnologiya Universiteti (HKUST)" [ref=f5e1213]
              - generic [ref=f5e1214]:
                - link "The Hong Kong University of Science and Technology (HKUST)" [ref=f5e1215] [cursor=pointer]:
                  - /url: /universities/hkust?tab=gallery
                - generic [ref=f5e1216]: PENDING
              - paragraph [ref=f5e1217]:
                - text: 廣九直通車 ·
                - link "CC BY-SA 4.0" [ref=f5e1218] [cursor=pointer]:
                  - /url: https://creativecommons.org/licenses/by-sa/4.0
              - link "Chief Executive Automobile in Hong Kong University of Science and Technology (South Gate), 2021 (1)" [ref=f5e1219] [cursor=pointer]:
                - /url: https://commons.wikimedia.org/wiki/File:Chief_Executive_Automobile_in_Hong_Kong_University_of_Science_and_Technology_(South_Gate),_2021_(1).jpg
            - generic [ref=f5e1220]:
              - button "Approve" [ref=f5e1221] [cursor=pointer]
              - button "Reject" [ref=f5e1225] [cursor=pointer]
            - group [ref=f5e1231]:
              - generic "Edit photo description" [ref=f5e1232] [cursor=pointer]
        - button "Load more" [ref=f5e1233] [cursor=pointer]
  - contentinfo [ref=f5e1234]:
    - generic [ref=f5e1235]:
      - generic [ref=f5e1236]:
        - generic [ref=f5e1237]:
          - generic [ref=f5e1238]:
            - img "UniPath" [ref=f5e1239]
            - generic [ref=f5e1240]: UniPath
          - paragraph [ref=f5e1241]: O‘zbekistonlik abituriyentlar uchun universitet qabuli va moslik yo‘riqnomasi
          - paragraph [ref=f5e1242]: Bu taxminiy moslik darajasi. Rasmiy qaror universitet tomonidan qabul qilinadi.
        - generic [ref=f5e1243]:
          - paragraph [ref=f5e1244]: Universitetlar
          - list [ref=f5e1245]:
            - listitem [ref=f5e1246]:
              - link "Universitetlar" [ref=f5e1247] [cursor=pointer]:
                - /url: /universities
            - listitem [ref=f5e1248]:
              - link "Kalkulyator" [ref=f5e1249] [cursor=pointer]:
                - /url: /calculator
            - listitem [ref=f5e1250]:
              - link "Solishtirish" [ref=f5e1251] [cursor=pointer]:
                - /url: /compare
            - listitem [ref=f5e1252]:
              - link "Saqlanganlar" [ref=f5e1253] [cursor=pointer]:
                - /url: /saved
        - generic [ref=f5e1254]:
          - paragraph [ref=f5e1255]: Biz haqimizda
          - list [ref=f5e1256]:
            - listitem [ref=f5e1257]:
              - link "Xarita" [ref=f5e1258] [cursor=pointer]:
                - /url: /map
            - listitem [ref=f5e1259]:
              - link "Essay yuborish" [ref=f5e1260] [cursor=pointer]:
                - /url: /essays/submit
            - listitem [ref=f5e1261]:
              - link "Metodologiya" [ref=f5e1262] [cursor=pointer]:
                - /url: /methodology
            - listitem [ref=f5e1263]:
              - link "Maxfiylik siyosati" [ref=f5e1264] [cursor=pointer]:
                - /url: /privacy
            - listitem [ref=f5e1265]:
              - link "Kontent qoidalari" [ref=f5e1266] [cursor=pointer]:
                - /url: /content-policy
            - listitem [ref=f5e1267]:
              - link "Mualliflik shikoyati" [ref=f5e1268] [cursor=pointer]:
                - /url: /report-copyright
            - listitem [ref=f5e1269]:
              - link "Sozlamalar / Settings" [ref=f5e1270] [cursor=pointer]:
                - /url: /settings
      - generic [ref=f5e1271]:
        - generic [ref=f5e1272]: © 2026 UniPath — Bakalavriat qabuli yo‘riqnomasi
        - generic [ref=f5e1273]: UZ / RU / EN
  - alert [ref=f5e1274]
```

# Test source

```ts
  84  |     }
  85  | 
  86  |     expect(errors).toEqual([]);
  87  |   });
  88  | 
  89  |   test('Quick calculator, optimistic save latency (<150ms), majors & shareable calculator', async ({
  90  |     page,
  91  |   }) => {
  92  |     test.setTimeout(90000);
  93  | 
  94  |     // Home quick calculator updates live with zero submit button
  95  |     await page.goto('/', { waitUntil: 'networkidle' });
  96  |     await expect(page.locator('#quick-fit input[id$="-ielts"]')).toBeVisible();
  97  |     await page.locator('#quick-fit input[id$="-ielts"]').fill('7.5');
  98  |     await page.locator('#quick-fit input[id$="-sat"]').fill('1480');
  99  |     await expect(page.locator('a[href^="/calculator?"]').first()).toBeVisible();
  100 | 
  101 |     // Instant optimistic Save interaction under 150ms visual state update
  102 |     await page.goto('/universities', { waitUntil: 'networkidle' });
  103 |     const firstCard = page.locator('article').first();
  104 |     const firstSaveBtn = firstCard.locator('button[aria-pressed]').first();
  105 |     await expect(firstSaveBtn).toBeVisible();
  106 |     await expect(firstSaveBtn).toHaveAttribute('aria-pressed', 'false');
  107 |     await firstSaveBtn.scrollIntoViewIfNeeded();
  108 |     const browserLatencyMs = await firstSaveBtn.evaluate(
  109 |       (btn) =>
  110 |         new Promise<number>((resolve) => {
  111 |           const t0 = performance.now();
  112 |           const obs = new MutationObserver(() => {
  113 |             if (btn.getAttribute('aria-pressed') === 'true') {
  114 |               obs.disconnect();
  115 |               resolve(performance.now() - t0);
  116 |             }
  117 |           });
  118 |           obs.observe(btn, { attributes: true, attributeFilter: ['aria-pressed'] });
  119 |           (btn as HTMLButtonElement).click();
  120 |         })
  121 |     );
  122 |     await expect(firstSaveBtn).toHaveAttribute('aria-pressed', 'true');
  123 |     expect(browserLatencyMs).toBeLessThan(150);
  124 | 
  125 |     // Client-side filter + sort on /majors
  126 |     await page.goto('/majors');
  127 |     await page.getByRole('button', { name: /Computer Science/i }).first().click();
  128 |     await expect(page).toHaveURL(/category=Computer(\+|%20)Science/);
  129 |     await page.locator('#majors-sort').selectOption('fit');
  130 | 
  131 |     // Guest profile with up-to-3 intended majors + calculator share URL (no PII)
  132 |     await page.goto('/profile');
  133 |     await page.locator('#prof-gpa').fill('4.5');
  134 |     await page.getByRole('button', { name: /Keyingi|Next/i }).click();
  135 |     await page.locator('#prof-ielts').fill('6.5');
  136 |     await page.locator('#prof-sat').fill('1300');
  137 |     await page.waitForTimeout(800);
  138 | 
  139 |     await page.goto('/calculator?ielts=7&sat=1400&gpa=3.8');
  140 |     await expect(page.locator('body')).toContainText(
  141 |       'Bu taxminiy moslik darajasi. Rasmiy qaror universitet tomonidan qabul qilinadi.'
  142 |     );
  143 |     await expect(page.locator('body')).not.toContainText('acceptance probability');
  144 |     await expect(page.locator('text=/Mos|Chegarada|Past|Strong Fit/i').first()).toBeVisible();
  145 | 
  146 |     await page.getByRole('button', { name: /Natijani ulashish|Share/i }).click();
  147 |     await expect(page.locator('body')).toContainText(/Havola nusxalandi|copied/i);
  148 |   });
  149 | 
  150 |   test('Admin login, end-to-end university update, and users management', async ({ page }) => {
  151 |     test.setTimeout(60000);
  152 |     await page.goto('/auth/login');
  153 |     await page.locator('#login-email').fill('admin@unipath.uz');
  154 |     await page.locator('#login-password').fill('AdminPassword2025!');
  155 |     await page.getByRole('button', { name: /Kirish|Log in/i }).click();
  156 | 
  157 |     await page.waitForURL('**/profile', { timeout: 15000 });
  158 |     await page.goto('/');
  159 |     await expect(page.getByRole('heading', { name: 'Sizga mos', exact: true })).toBeVisible();
  160 |     await page.locator('main').getByRole('link', { name: 'Bosh sahifa', exact: true }).click();
  161 |     await expect(page).toHaveURL(/\/welcome$/);
  162 |     await page.goto('/admin');
  163 |     await expect(page.locator('body')).toContainText('9-Tab University Completeness Dashboard');
  164 | 
  165 |     await page.goto('/admin/reviews');
  166 |     await expect(page.locator('body')).toContainText('Moderation Queue');
  167 |     await page.goto('/admin/essays');
  168 |     await expect(page.locator('body')).toContainText('Essays');
  169 |     await page.goto('/admin/media');
  170 |     await expect(page.locator('body')).toContainText('Campus Photos');
  171 |     for (const university of ['mit', 'harvard-university']) {
  172 |       const photoResult = await page.request.get(`/api/admin/media?status=APPROVED&university=${university}`);
  173 |       expect(photoResult.ok()).toBeTruthy();
  174 |       const { items } = await photoResult.json();
  175 |       const licensed = items.find((item: { assetKey?: string; thumbPath?: string }) =>
  176 |         university === 'mit' ? item.assetKey && item.thumbPath : !item.assetKey && item.thumbPath);
  177 |       if (licensed) {
  178 |         const publicPhoto = () => page.request.get(licensed.thumbPath);
  179 |         expect((await publicPhoto()).status()).toBe(200);
  180 |         try {
  181 |           expect((await page.request.patch('/api/admin/media', { data: { id: licensed.id, action: 'HIDE' } })).ok()).toBeTruthy();
  182 |           expect((await publicPhoto()).status()).toBe(404);
  183 |         } finally {
> 184 |           expect((await page.request.patch('/api/admin/media', { data: { id: licensed.id, action: 'APPROVE' } })).ok()).toBeTruthy();
      |                                                                                                                         ^ Error: expect(received).toBeTruthy()
  185 |         }
  186 |         expect((await publicPhoto()).status()).toBe(200);
  187 |       }
  188 |     }
  189 |     await page.goto('/admin/reports');
  190 |     await expect(page.locator('body')).toContainText('Content Reports');
  191 | 
  192 |     await page.goto('/admin/universities');
  193 |     await expect(page.locator('table')).toBeVisible();
  194 | 
  195 |     // Edit Westminster University note/application fee check -> verify public page loads cleanly
  196 |     await page.getByRole('button', { name: /Edit Westminster/i }).click();
  197 |     await expect(page.getByRole('dialog')).toBeVisible();
  198 |     await page.getByRole('button', { name: 'Save University' }).click();
  199 |     await expect(page.getByRole('dialog')).toBeHidden();
  200 | 
  201 |     // Confirm audit log captured update
  202 |     await page.goto('/admin');
  203 |     await expect(page.locator('body')).toContainText('admin@unipath.uz');
  204 | 
  205 |     await page.goto('/admin/users');
  206 |     await expect(page.locator('body')).toContainText('admin@unipath.uz');
  207 |   });
  208 | 
  209 |   test('Capture responsive visual screenshots (360, 390, 768, 1280 light & dark)', async ({
  210 |     page,
  211 |   }, testInfo) => {
  212 |     if (testInfo.project.name !== 'chromium') {
  213 |       test.skip();
  214 |     }
  215 |     test.setTimeout(90000);
  216 |     fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  217 | 
  218 |     const viewports = [
  219 |       { name: 'mobile-360', width: 360, height: 800 },
  220 |       { name: 'mobile-390', width: 390, height: 844 },
  221 |       { name: 'tablet-768', width: 768, height: 1024 },
  222 |       { name: 'desktop-1280', width: 1280, height: 800 },
  223 |     ];
  224 | 
  225 |     for (const vp of viewports) {
  226 |       await page.setViewportSize({ width: vp.width, height: vp.height });
  227 |       await page.goto('/', { waitUntil: 'networkidle' });
  228 |       const overflowHome = await page.evaluate(
  229 |         () => document.documentElement.scrollWidth > window.innerWidth + 2
  230 |       );
  231 |       expect(overflowHome, `Overflow on / at ${vp.name}`).toBe(false);
  232 |       await page.screenshot({
  233 |         path: path.join(SCREENSHOT_DIR, `home-${vp.name}-light.png`),
  234 |         fullPage: false,
  235 |       });
  236 | 
  237 |       await page.goto('/universities', { waitUntil: 'networkidle' });
  238 |       await page.screenshot({
  239 |         path: path.join(SCREENSHOT_DIR, `universities-${vp.name}-light.png`),
  240 |         fullPage: false,
  241 |       });
  242 | 
  243 |       await page.goto('/majors', { waitUntil: 'networkidle' });
  244 |       await page.screenshot({
  245 |         path: path.join(SCREENSHOT_DIR, `majors-${vp.name}-light.png`),
  246 |         fullPage: false,
  247 |       });
  248 |     }
  249 | 
  250 |     // Dark mode check on 1280px & 390px
  251 |     await page.emulateMedia({ colorScheme: 'dark' });
  252 |     await page.setViewportSize({ width: 1280, height: 800 });
  253 |     await page.goto('/universities/mit', { waitUntil: 'networkidle' });
  254 |     await page.evaluate(() => document.documentElement.classList.add('dark'));
  255 |     await page.screenshot({
  256 |       path: path.join(SCREENSHOT_DIR, 'detail-mit-1280-dark.png'),
  257 |       fullPage: false,
  258 |     });
  259 | 
  260 |     await page.setViewportSize({ width: 390, height: 844 });
  261 |     await page.goto('/', { waitUntil: 'networkidle' });
  262 |     await page.evaluate(() => document.documentElement.classList.add('dark'));
  263 |     await page.screenshot({
  264 |       path: path.join(SCREENSHOT_DIR, 'home-390-dark.png'),
  265 |       fullPage: false,
  266 |     });
  267 |   });
  268 | });
  269 | 
```