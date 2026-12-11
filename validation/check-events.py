import json
from pathlib import Path
p=Path('output/android');s=(p/'logcat.txt').read_text(errors='replace')
for marker in ['HW9_RESTORED_TOKEN','HW9_POST_CREATED','HW9_POST_DELETED']:
    assert marker in s, marker
reads=[line for line in s.splitlines() if 'HW9_MESSAGES_READ Alpha Room' in line]
assert len(reads)>=5, ('room focus, pull-to-refresh, and mutation refreshes',len(reads))
assert 'HW9_REQUEST POST messages?chatroom=Alpha%20Room Bearer explicit-fixture-token' in s
assert 'HW9_REQUEST DELETE messages?id=4 Bearer explicit-fixture-token' in s
assert 'HW9_REQUEST GET messages?chatroom=Beta%20Room public' in s
assert 'HW9_REQUEST POST logout' not in s
(p/'events.json').write_text(json.dumps({'securestore_restored_token':True,'authorized_post_delete':True,'alpha_reads':len(reads),'fixture_only':True},indent=2))
print('HW9_NATIVE_EVENTS_PASSED')
