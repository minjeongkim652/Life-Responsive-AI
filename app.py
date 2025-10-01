import os
import re
import math
from datetime import datetime, timezone
from werkzeug.utils import secure_filename
from flask import Flask, render_template, request, redirect, url_for, g, flash, session, abort
from werkzeug.security import generate_password_hash, check_password_hash
from markupsafe import Markup, escape
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError
from bson.objectid import ObjectId

app = Flask(__name__) 
app.secret_key = os.urandom(24) 

# --- MongoDB Configuration --- > MongoDB 설정 관련 코드
# Make sure your MongoDB server is running  
MONGO_URI = "mongodb://localhost:27017/"
DATABASE_NAME = "crud_app"    

def get_db():
    """
    Opens a new database connection if there is none yet for the
    current application context.
    """
    if 'db' not in g:
        client = MongoClient(MONGO_URI)
        g.db = client[DATABASE_NAME]
    return g.db

@app.teardown_appcontext
def close_connection(exception):
    pass

def setup_indexes():
    """Sets up necessary indexes for the collections."""
    with app.app_context():
        db = get_db()
        db.users.create_index("username", unique=True)
        print("Indexes created for 'users' collection.")
        
@app.cli.command('initdb')
def initdb_command():
    """Initializes the database indexes."""
    setup_indexes()

@app.before_request
def load_logged_in_user():
    user_id = session.get('user_id')
    g.user = None
    if user_id is not None:
        db = get_db()
        try:
            user_data = db.users.find_one({'_id': ObjectId(user_id)})
            if user_data:
                g.user = user_data
        except Exception:
            session.clear()
    
# --- Custom Filters ---
@app.template_filter('nl2br')
def nl2br(value):
    if not value:
        return ''
    escaped_value = escape(value)
    return Markup(escaped_value.replace('\n', '<br>\n'))

# --- User Authentication --- > 사용자 인증
@app.route('/')
def index():
    if g.user:
        # If user is logged in, show main.html with date
        today = datetime.now()
        formatted_date = today.strftime("%Y년 %m월 %d일")
        return render_template('main.html', today_date=formatted_date)
    else:
        # If not logged in, show index.html
        return render_template('index.html')

# 회원가입
@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        password_2 = request.form.get('re_password')
        userbirth = request.form.get('userbirth')
        userid = request.form.get('userid')
        useraddress = request.form.get('useraddress')
        email = request.form.get('email')
        db = get_db()
        error = None

        if not username: error = 'username is required.'
        elif not password: error = 'password is required.'
        elif password != password_2:
            error = '비밀번호가 일치하지 않습니다.'
        elif not re.match(r'^(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,16}$', password):
            error = '비밀번호는 8~16자의 소문자, 숫자, 특수문자(@$!%*?&#)를 포함해야 합니다.'
        elif not userbirth: error = 'userbirth is required.'
        elif not userid: error = 'userid is required.'
        elif not re.match("^[a-z]+$", userid): error = '아이디는 영어 소문자로만 생성 가능합니다.'
        elif not email: error = 'email is required.'
        elif not useraddress: error = 'useraddress is required.'

        if error is None:  
            try:
                # Ensure indexes are created before the first signup
                db.users.create_index("username", unique=True)
                db.users.create_index("email", unique=True)
                db.users.insert_one({
                    "username": username,
                    "password": generate_password_hash(password, method='pbkdf2:sha256'),
                    "userbirth": userbirth,
                    "userid":userid,
                    "email": email,
                    "useraddress":useraddress
                })
                flash('회원가입이 완료되었습니다. 로그인해주세요.', 'success') 
                return redirect(url_for('login'))
            except DuplicateKeyError:
                error = f"User {username} is already registered."
        
        flash(error, 'danger')

    return render_template('signup.html')

# 아이디 중복 체크
@app.route('/check_userid', methods=['POST'])
def check_userid():
    """Checks if a userid is already taken."""
    userid = request.json.get('userid')
    if not userid:
        return {"error": "User ID is required"}, 400

    db = get_db()
    user = db.users.find_one({'userid': userid})
    
    return {"available": user is None}

# 로그인
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        userid = request.form['userid']
        password = request.form['password']
        db = get_db()
        error = None
        user = db.users.find_one({'userid': userid})
        
        if user is None:
            error = 'Incorrect userid.'
        elif not check_password_hash(user['password'], password):
            error = 'Incorrect password.'
        
        if error is None:
            session.clear()
            session['user_id'] = str(user['_id'])
            session['userid'] = user['userid']
            session['username'] = user['username']
            flash('로그인에 성공했습니다.', 'success')
            return redirect(url_for('index'))
        
        flash(error, 'danger')
        
    return render_template('login.html')

# 로그아웃
@app.route('/logout')
def logout():
    session.clear()
    flash('로그아웃되었습니다.', 'info')
    return redirect(url_for('index'))


# 메인 페이지
@app.route('/main')
def main_page():
    """Renders the main page with the current date."""
    today = datetime.now()
    # Format date to "YYYY년 MM월 DD일"
    formatted_date = today.strftime("%Y년 %m월 %d일")
    return render_template('main.html', today_date=formatted_date)


import math

# 공지사항 페이지
@app.route('/notice')
def notice_page():
    """Renders the notice page, handling search and pagination."""
    db = get_db()
    
    # Search logic
    search_type = request.args.get('search_type', 'all')
    search_query = request.args.get('search_query', '')
    query = {}
    if search_query:
        regex_query = {'$regex': search_query, '$options': 'i'}
        if search_type == 'title':
            query = {'title': regex_query}
        elif search_type == 'content':
            query = {'content': regex_query}
        else: # 'all'
            query = {'$or': [{'title': regex_query}, {'content': regex_query}]}

    # Pagination logic
    page = request.args.get('page', 1, type=int)
    ITEMS_PER_PAGE = 10
    total_notices_count = db.notices.count_documents(query)
    total_pages = math.ceil(total_notices_count / ITEMS_PER_PAGE)
    skip = (page - 1) * ITEMS_PER_PAGE

    # Fetch notices for the current page
    notices_cursor = db.notices.find(query).sort('id', -1).skip(skip).limit(ITEMS_PER_PAGE)
    notices_list = list(notices_cursor)
    
    # Get the total count of ALL notices for the top display
    total_all_notices = db.notices.count_documents({})

    return render_template('notice.html', 
                           notices=notices_list, 
                           total=total_all_notices,
                           search_type=search_type,
                           search_query=search_query,
                           current_page=page,
                           total_pages=total_pages)

def get_next_sequence(name):
    """Gets the next sequence number for a given counter name."""
    db = get_db()
    ret = db.counters.find_one_and_update(
        { '_id': name },
        { '$inc': { 'seq': 1 } },
        return_document=True,
        upsert=True
    )
    return ret['seq']

# 공지사항 글쓰기
@app.route('/write_notice', methods=['GET', 'POST'])
def write_notice_page():
    """Handles notice creation."""
    if not g.user:
        flash('로그인이 필요한 서비스입니다.', 'danger')
        return redirect(url_for('login'))

    if request.method == 'POST':
        title = request.form.get('title')
        content = request.form.get('content')
        error = None

        if not title:
            error = '제목을 입력해주세요.'
        elif not content:
            error = '내용을 입력해주세요.'

        if error is None:
            db = get_db()
            db.notices.insert_one({
                'id': get_next_sequence('notice_id'),
                'title': title,
                'content': content,
                'author': g.user['username'],
                'date': datetime.now().strftime("%Y-%m-%d")
            })
            flash('게시글이 성공적으로 등록되었습니다.', 'success')
            return redirect(url_for('notice_page'))
        
        flash(error, 'danger')

    return render_template('write_notice.html')


# 공지사항 상세 보기 페이지
@app.route('/notice/<int:notice_id>')
def notice_detail_page(notice_id):
    """Displays the detail page for a single notice."""
    db = get_db()
    notice = db.notices.find_one({'id': notice_id})
    if notice is None:
        abort(404) # Not found
    return render_template('notice_detail.html', notice=notice)


# 연락망 페이지 - 데이터베이스 연동
@app.route('/contact-list')
def contact_list_page():
    """Renders the contact list page with data from MongoDB, including search and filtering."""
    if not g.user:
        flash('로그인 후 이용해주세요.', 'danger')
        return redirect(url_for('login'))

    db = get_db()
    query = {}

    search_type = request.args.get('search_type', 'all')
    search_query = request.args.get('search_query', '')
    query = {}

    if search_query:
        regex_query = {'$regex': search_query, '$options': 'i'}
        
        # Specific field search
        if search_type == 'name':
            query['name'] = regex_query
        elif search_type == 'address':
            query['$or'] = [{'address': regex_query}, {'detailAddress': regex_query}]
        elif search_type == 'phone':
            query['phone'] = regex_query
        elif search_type == 'guardian_name':
            query['guardian.name'] = regex_query
        elif search_type == 'guardian_phone':
            query['guardian.phone'] = regex_query
        elif search_type == 'notes':
            query['notes'] = regex_query
        # 'all' search
        else: 
            or_conditions = [
                {'name': regex_query},
                {'address': regex_query},
                {'detailAddress': regex_query},
                {'phone': regex_query},
                {'guardian.name': regex_query},
                {'guardian.phone': regex_query},
                {'notes': regex_query},
                {'birthdate': regex_query} # This handles partial matches like year
            ]
            # If user enters YYYYMMDD, add an exact match for the formatted date
            if len(search_query) == 8 and search_query.isdigit():
                formatted_bday = f"{search_query[:4]}-{search_query[4:6]}-{search_query[6:]}"
                or_conditions.append({'birthdate': formatted_bday})
            
            query['$or'] = or_conditions

    contacts = list(db.contacts.find(query))

    return render_template('contact-list.html', 
                           contacts=contacts)

# 연락처 추가
@app.route('/contact/add', methods=['GET', 'POST'])
def add_contact():
    """Handles adding a new contact."""
    if not g.user:
        flash('로그인이 필요한 서비스입니다.', 'danger')
        return redirect(url_for('login'))

    if request.method == 'POST':
        birthdate = request.form.get('birthdate', '')
        # Auto-format YYYYMMDD to YYYY-MM-DD
        if len(birthdate) == 8 and birthdate.isdigit():
            birthdate = f"{birthdate[:4]}-{birthdate[4:6]}-{birthdate[6:]}"
        if birthdate:
            try:
                datetime.strptime(birthdate, '%Y-%m-%d')
            except ValueError:
                flash('생년월일 형식이 올바르지 않습니다. YYYY-MM-DD 형식으로 입력해주세요.', 'danger')
                # Re-render the form with the data the user entered
                contact_data = {
                    'name': request.form.get('name'),
                    'birthdate': birthdate,
                    'postcode': request.form.get('postcode'),
                    'address': request.form.get('address'),
                    'detailAddress': request.form.get('detailAddress'),
                    'phone': request.form.get('phone'),
                    'status': request.form.get('status'),
                    'guardian': {
                        'name': request.form.get('guardian_name'),
                        'relationship': request.form.get('guardian_relationship'),
                        'phone': request.form.get('guardian_phone'),
                    }
                }
                return render_template('contact_form.html', contact=contact_data)

        db = get_db()
        db.contacts.insert_one({
            'name': request.form['name'],
            'birthdate': request.form.get('birthdate', ''),
            'postcode': request.form.get('postcode', ''),
            'address': request.form.get('address', ''),
            'detailAddress': request.form.get('detailAddress', ''),
            'phone': request.form.get('phone', ''),
            'guardian': {
                'name': request.form.get('guardian_name', ''),
                'relationship': request.form.get('guardian_relationship', ''),
                'phone': request.form.get('guardian_phone', '')
            },
            'status': request.form.get('status', '정상'),
            'notes': ''  # 메모는 별도로 관리하므로 빈 문자열로 초기화
        })
        flash('새로운 어르신 정보가 등록되었습니다.', 'success')
        return redirect(url_for('contact_list_page'))

    return render_template('contact_form.html', contact=None)

# 연락처 수정
@app.route('/contact/edit/<contact_id>', methods=['GET', 'POST'])
def edit_contact(contact_id):
    """Handles editing an existing contact."""
    if not g.user:
        flash('로그인이 필요한 서비스입니다.', 'danger')
        return redirect(url_for('login'))

    db = get_db()
    contact = db.contacts.find_one({'_id': ObjectId(contact_id)})
    if not contact:
        abort(404)

    if request.method == 'POST':
        birthdate = request.form.get('birthdate', '')
        # Auto-format YYYYMMDD to YYYY-MM-DD
        if len(birthdate) == 8 and birthdate.isdigit():
            birthdate = f"{birthdate[:4]}-{birthdate[4:6]}-{birthdate[6:]}"

        if birthdate:
            try:
                datetime.strptime(birthdate, '%Y-%m-%d')
            except ValueError:
                flash('생년월일 형식이 올바르지 않습니다. YYYY-MM-DD 형식으로 입력해주세요.', 'danger')
                return render_template('contact_form.html', contact=contact)

        db.contacts.update_one({'_id': ObjectId(contact_id)}, {'$set': {
            'name': request.form['name'],
            'birthdate': request.form.get('birthdate', ''),
            'postcode': request.form.get('postcode', ''),
            'address': request.form.get('address', ''),
            'detailAddress': request.form.get('detailAddress', ''),
            'phone': request.form.get('phone', ''),
            'guardian': {
                'name': request.form.get('guardian_name', ''),
                'relationship': request.form.get('guardian_relationship', ''),
                'phone': request.form.get('guardian_phone', '')
            },
            'status': request.form.get('status', '정상')
        }})
        flash('어르신 정보가 수정되었습니다.', 'success')
        return redirect(url_for('contact_list_page'))

    return render_template('contact_form.html', contact=contact)

# 메모(특이사항) 저장 API
@app.route('/contact/memo/<contact_id>', methods=['POST'])
def save_memo(contact_id):
    """Saves or updates the notes for a specific contact."""
    if not g.user:
        return {"error": "로그인이 필요합니다."}, 401

    db = get_db()
    notes = request.json.get('notes', '')
    
    result = db.contacts.update_one(
        {'_id': ObjectId(contact_id)},
        {'$set': {'notes': notes}}
    )

    if result.matched_count == 1:
        return {"success": True, "message": "메모가 저장되었습니다."}
    else:
        return {"error": "연락처를 찾을 수 없습니다."}, 404

# 연락처 삭제
@app.route('/contact/delete/<contact_id>', methods=['POST'])
def delete_contact(contact_id):
    """Handles deleting a contact."""
    if not g.user:
        flash('로그인이 필요한 서비스입니다.', 'danger')
        return redirect(url_for('login'))
        
    db = get_db()
    result = db.contacts.delete_one({'_id': ObjectId(contact_id)})
    if result.deleted_count == 1:
        flash('어르신 정보가 삭제되었습니다.', 'success')
    else:
        flash('삭제에 실패했습니다.', 'danger')
    return redirect(url_for('contact_list_page'))

# 아이디 찾기
@app.route('/find-id', methods=['GET', 'POST'])
def find_id():
    if request.method == 'POST':
        username = request.form.get('username')
        userbirth = request.form.get('userbirth')

        if not username or not userbirth:
            flash('이름과 생년월일을 모두 입력해주세요.', 'danger')
            return render_template('find_id.html')

        db = get_db()
        user = db.users.find_one({'username': username, 'userbirth': userbirth})

        if user:
            return render_template('find_id.html', found_userid=user['userid'])
        else:
            flash('일치하는 사용자 정보가 없습니다.', 'danger')
            return redirect(url_for('find_id'))
            
    return render_template('find_id.html')


# 비밀번호 찾기
@app.route('/find-password', methods=['GET', 'POST'])
def find_password():
    if request.method == 'POST':
        userid = request.form.get('userid')
        email = request.form.get('email')

        if not userid or not email:
            flash('아이디와 이메일을 모두 입력해주세요.', 'danger')
            return render_template('find_password.html')

        db = get_db()
        user = db.users.find_one({'userid': userid, 'email': email})

        if user:
            # In a real application, you would generate a reset token and send an email.
            flash('일치하는 정보를 찾았습니다. 실제 시스템에서는 이메일로 비밀번호 재설정 링크가 전송됩니다.', 'success')
            return redirect(url_for('login'))
        else:
            flash('일치하는 사용자 정보가 없습니다.', 'danger')
            return redirect(url_for('find_password'))
            
    return render_template('find_password.html')


# 계량기 페이지
@app.route('/meter')
def meter_page():
    """Renders the meter page."""
    if not g.user:
        flash('로그인이 필요한 서비스입니다.', 'danger')
        return redirect(url_for('login'))
    return render_template('meter.html')

# 이상 감지 페이지
@app.route('/anomaly-detection')
def anomaly_detection_page():
    """Renders the anomaly detection page."""
    if not g.user:
        flash('로그인이 필요한 서비스입니다.', 'danger')
        return redirect(url_for('login'))
    return render_template('anomaly_detection.html')


if __name__ == '__main__':
    # The initdb command should be run manually once for setting up indexes.
    # e.g., "flask --app app initdb"
    # No automatic DB creation on startup needed like with a file-based DB.
    app.run(debug=True, port=5001)