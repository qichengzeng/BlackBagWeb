<template>
	<el-dialog v-model="viewFuncVisiable" title='查看函数体' style='width: 1250px;' z-index="99999999" :append-to-body='true'>
		<BodyEdit :bind_case_data='[]' v-model='func_script' lang='python' height="600px" ></BodyEdit>
	</el-dialog>
	<el-input v-model="localValue"  @focus="handleFocus" @blur="handleBlur" v-if='depth>=1' size='large' class='input'>
	   <template #suffix>
			 <el-dropdown @command="handleCommand">
				<el-icon><Menu /></el-icon>
				<template #dropdown>
				  <el-dropdown-menu>
					<el-dropdown-item :command="{type: 'func_generate'}" v-if='depth===0'>参数构造器</el-dropdown-item>
					<el-dropdown-item :command="{type: 'bind_enum'}">枚举值引用</el-dropdown-item>
					<el-dropdown-item :command="{type: 'bind_env_params'}">环境变量引用</el-dropdown-item>
					<el-dropdown-item :command="{type: 'bind_step_params'}" v-if='!is_case_params'>步骤变量引用</el-dropdown-item>
				  </el-dropdown-menu>
				</template>
			  </el-dropdown>
	   </template>
	</el-input>
	<el-dropdown @command="handleCommand" style="margin-top: 2.2px;" v-if='depth<1'>
		<el-button type='success'>快捷变量引用</el-button>
		<template #dropdown>
		  <el-dropdown-menu>
			<el-dropdown-item :command="{type: 'func_generate'}">参数构造器</el-dropdown-item>
			<el-dropdown-item :command="{type: 'bind_enum'}">枚举值引用</el-dropdown-item>
			<el-dropdown-item :command="{type: 'bind_env_params'}">环境变量引用</el-dropdown-item>
			<el-dropdown-item :command="{type: 'bind_step_params'}" v-if='!is_case_params'>步骤变量引用</el-dropdown-item>
		  </el-dropdown-menu>
		</template>
	</el-dropdown>
	<el-drawer v-model="bindParamsVisible" title="环境变量引用" size="calc(100vw)" draggable :append-to-body='true'>
		<el-tabs v-model='bind_active_name' type='border-card'  style='align-items: center, justify-content: center'>
			<el-tab-pane  lazy='true' label="引用环境变量" name='env_bind'>
				<vxe-table header-align="center" :data="bind_env_params" height="800" show-overflow>
					<vxe-column field="name" title="变量名称" min-width="250" align="center"/>
					<vxe-column field="value" title="变量值" min-width="250" align="center"/>
					<vxe-column field="env_name" title="所属环境" min-width="250" align="center" :filters="envFilterOptions" :filter-multiple="false"/>
					<vxe-column field="remark" title="变量说明" min-width="220" align="center"/>
					<vxe-column title="操作" width="100" header-align="center" align="center">
					   <template #default="{ row, rowIndex }">
							<el-button type='success' @click="bind(row.name)">绑定</el-button>
					   </template>
					</vxe-column>
				</vxe-table>
			</el-tab-pane>
			<el-tab-pane  lazy='true' label="引用用例变量" name='case_bind' >
				<vxe-table header-align="center" :data="bind_case_params" height="800" show-overflow>
					<vxe-column field="name" title="变量名称" min-width="250" align="center"/>
					<vxe-column field="value" title="变量值" min-width="250" align="center"/>
					<vxe-column field="remark" title="变量说明" min-width="220" align="center"/>
					<vxe-column title="操作" width="100" header-align="center" align="center">
					   <template #default="{ row, rowIndex }">
							<el-button type='success' @click="bind_case(row.name)">绑定</el-button>
					   </template>
					</vxe-column>
				</vxe-table>
			</el-tab-pane>
			<el-tab-pane  lazy='true' label="引用数据集" name='case_data'>
				<vxe-table header-align="center" :data="_bind_case_data" height="800" show-overflow>
					<vxe-column field="params_name" title="变量名称" min-width="250" align="center"/>
					<vxe-column title="操作" width="100" header-align="center" align="center">
					   <template #default="{ row, rowIndex }">
							<el-button type='success' @click="bind_case_data_func(row.params_name)">绑定</el-button>
					   </template>
					</vxe-column>
				</vxe-table>
			</el-tab-pane>
		</el-tabs>
	</el-drawer>
	<el-dialog v-model="bindEnumVisible" title="枚举值引用" width="920" style="height: 600px;" draggable :append-to-body='true'>
		<el-select style="width: 100%; margin-bottom: 20px;" placeholder="请选择枚举值" @change='enumChange' v-model="enum_name" filterable class="select"
									size='large'
									popper-class='select-dropdown-rounded'>
			<template  v-for="enum_obj in enum_list.results">
				<el-option :label="`${enum_obj.name}${enum_obj.desc ? ' (' + enum_obj.desc + ')' : ''}`" :value='enum_obj.value' :vale-key='enum_obj.value'></el-option>
			</template>
		</el-select>
		<vxe-table header-align="center" :data="enum_value_list" height="450" show-overflow>
			<vxe-column field="name" title="变量名称" min-width="250" align="center"/>
			<vxe-column field="value" title="变量值" min-width="250" align="center"/>
			<vxe-column field="explain" title="变量说明" min-width="220" align="center"/>
			<vxe-column title="操作" width="100" header-align="center" align="center">
			   <template #default="{ row, rowIndex }">
					<el-button type='success' @click="bind_enum(row.value)">绑定</el-button>
			   </template>
			</vxe-column>
		</vxe-table>
	</el-dialog>
	<el-drawer v-model="StepParamsVisible" title="步骤变量引用" size="calc(100vw)"   destroy-on-close draggable :append-to-body='true'>
		<el-tabs tab-position="right" v-model="step_active_tab"  @tab-change='toStepParams' style="height: 100%" type='card'>
			<el-tab-pane v-for="step, index in sliceSteps" :key="index" :name="index" lazy='true'>
				<template #label>
					<div style="float: left;">
						<span v-if='step.desc.length <= 10' >{{ index + 1}}. {{ step.desc }}</span>
						<el-tooltip v-if='step.desc.length > 10' effect="dark" :content="step.desc" placement="top-start">
							<span >{{ index + 1}} {{ step.desc.slice(0, 10) }}...</span>
						</el-tooltip>
					</div>
				</template>
				<el-tabs tab-position="top"  v-model="step_response_tab" @tab-change='handlerStepParams' type='card'>
					<el-tab-pane key="stepParams" label="stepParams" name="stepParams" lazy='true'>
						<vxe-table header-align="center" :data="step.step_params" show-overflow>
							<vxe-column field="name" title="变量名称" min-width="250" align="center"/>
							<vxe-column field="value" title="变量值" min-width="250" align="center"/>
							<vxe-column field="explain" title="变量说明" min-width="220" align="center"/>
							<vxe-column title="操作" width="100" header-align="center" align="center">
							   <template #default="{ row, rowIndex }">
									<el-button type='success' @click="bind_step_params(row.name)">绑定</el-button>
							   </template>
							</vxe-column>
						</vxe-table>
					</el-tab-pane>
					<el-tab-pane key="runTimes" label="runTimes" name="runTimes" lazy='true'/>
					<el-tab-pane key="apiUri" label="apiUri" name="apiUri" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request" />
					<el-tab-pane key="apiUrl" label="apiUrl" name="apiUrl" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request" />
					<el-tab-pane key="apiHost" label="apiHost" name="apiHost" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request" />
					<el-tab-pane key="apiMethod" label="apiMethod" name="apiMethod" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request">
					</el-tab-pane>
					<el-tab-pane key="apiRequestHeaders" label="apiRequestHeaders" name="apiRequestHeaders" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request">
						<vxe-table header-align="center" :data="one_step_obj.api_headers" show-overflow>
							<vxe-column field="name" title="变量名称" min-width="250" align="center"/>
							<vxe-column field="value" title="变量值" min-width="250" align="center"/>
							<vxe-column field="explain" title="变量说明" min-width="220" align="center"/>
							<vxe-column title="操作" width="100" header-align="center" align="center">
							   <template #default="{ row, rowIndex }">
									<el-button type='success' @click="bind_step_headers(row.name)">绑定</el-button>
							   </template>
							</vxe-column>
						</vxe-table>
					</el-tab-pane>
					<el-tab-pane key="apiRequestParams" label="apiRequestParams" name="apiRequestParams" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request">
						<vxe-table header-align="center" :data="one_step_obj.api_params" show-overflow>
							<vxe-column field="name" title="变量名称" min-width="250" align="center"/>
							<vxe-column field="value" title="变量值" min-width="250" align="center"/>
							<vxe-column field="explain" title="变量说明" min-width="220" align="center"/>
							<vxe-column title="操作" width="100" header-align="center" align="center">
							   <template #default="{ row, rowIndex }">
									<el-button type='success' @click="bind_api_params(row.name)">绑定</el-button>
							   </template>
							</vxe-column>
						</vxe-table>
					</el-tab-pane>
					<el-tab-pane key="apiRequestBody" label="apiRequestBody" name="apiRequestBody" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request">
						<vxe-table
							ref="tableRef"
							height="700" 
							header-align="center"
							:row-config="{height: 45, keyField: 'id'}"
							:scroll-y="{enabled: true, gt: 0, mode: 'wheel', oSize: 30, threshold: 0}"
							show-overflow
							:tree-config="treeConfig"
						    :data="one_step_obj.api_json">
						     <vxe-column field="name" title="参数名称" min-width="250" tree-node align="center" />
							 <vxe-column field="type" title="参数类型" width="120" >
							   <template #edit="{ row }">
							     <el-select v-model="row.type" @change='typeChange(row)' class="select"
									size='large'
									popper-class='select-dropdown-rounded'>
							       <el-option v-for="value in type_list" :label="value" :value="value" ></el-option>
							     </el-select>
							   </template>
							 </vxe-column>
							 <vxe-column field="value" title="参数值" min-width="250"  align="center" />
							 <vxe-column field="explain" title="参数说明" min-width="220"  align="center" />
							 <vxe-column title="操作" width="100" header-align="center" align="center">
							    <template #default="{ row, rowIndex }">
							 		<el-button type='success' @click="bind_body_params(row)">绑定</el-button>
							    </template>
							 </vxe-column>
						</vxe-table>
					</el-tab-pane>
					<el-tab-pane key="apiStatusCode" label="apiStatusCode" name="apiStatusCode" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request">
					</el-tab-pane>
					<el-tab-pane key="apiResponseHeaders" label="apiResponseHeaders" name="apiResponseHeaders" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request">
					</el-tab-pane>
					<el-tab-pane key="apiResponseCookies" label="apiResponseCookies" name="apiResponseCookies" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request">
					</el-tab-pane>
					<el-tab-pane key="apiResponseBody" label="apiResponseBody" name="apiResponseBody" lazy='true' v-if="step.type === StepType.Request || step.com_step_type === StepType.Request">
						<vxe-table
							ref="tableRef"
							header-align="center"
							height="700" 
							:row-config="{height: 45, keyField: 'id'}"
							:scroll-y="{enabled: true, gt: 0, mode: 'wheel', oSize: 30, threshold: 0}"
							show-overflow
							:tree-config="treeConfig"
						    :data="one_step_obj.api_response">
						     <vxe-column field="name" title="参数名称" min-width="250" tree-node align="center" />
							 <vxe-column field="type" title="参数类型" width="120" >
							   <template #edit="{ row }">
							     <el-select v-model="row.type" @change='typeChange(row)' class="select"
									size='large'
									popper-class='select-dropdown-rounded'>
							       <el-option v-for="value in type_list" :label="value" :value="value" ></el-option>
							     </el-select>
							   </template>
							 </vxe-column>
							 <vxe-column field="value" title="参数值" min-width="250"  align="center" />
							 <vxe-column field="explain" title="参数说明" min-width="220"  align="center" />
							 <vxe-column title="操作" width="100" header-align="center" align="center">
							    <template #default="{ row, rowIndex }">
							 		<el-button type='success' @click="bind_response_body(row)">绑定</el-button>
							    </template>
							 </vxe-column>
						</vxe-table>
					</el-tab-pane>
					<el-tab-pane key="funcParams" label="funcParams" name="funcParams" lazy='true'>
						<vxe-table
							ref="tableRef"
							height="700" 
							header-align="center"
							:row-config="{height: 45, keyField: 'id'}"
							:scroll-y="{enabled: true, gt: 0, mode: 'wheel', oSize: 30, threshold: 0}"
							show-overflow
							:tree-config="treeConfig"
						    :data="one_step_obj.func_params">
						     <vxe-column field="name" title="参数名称" min-width="250" tree-node align="center" />
							 <vxe-column field="type" title="参数类型" width="120" >
							   <template #edit="{ row }">
							     <el-select v-model="row.type" @change='typeChange(row)' class="select"
									size='large'
									popper-class='select-dropdown-rounded'>
							       <el-option v-for="value in type_list" :label="value" :value="value" ></el-option>
							     </el-select>
							   </template>
							 </vxe-column>
							 <vxe-column field="value" title="参数值" min-width="250"  align="center" />
							 <vxe-column field="explain" title="参数说明" min-width="220"  align="center" />
							 <vxe-column title="操作" width="100" header-align="center" align="center">
							    <template #default="{ row, rowIndex }">
							 		<el-button type='success' @click="bind_func_params(row)">绑定</el-button>
							    </template>
							 </vxe-column>
						</vxe-table>
					</el-tab-pane>
					<el-tab-pane key="funcReturn" label="funcReturn" name="funcReturn" lazy='true'>
					</el-tab-pane>
				</el-tabs>
			</el-tab-pane>
		</el-tabs>
	</el-drawer>
	<el-drawer v-model="funcVisible" title="参数构造器" size="calc(100vw)"  :close-on-click-modal='false' :show-close='show_close' draggable>
		<el-row>
			<el-col :span='21'>
				<el-cascader  ref="cascaderRef" :teleported='false' @change="actionChange()" collapse-tags v-model='this.func_values' :options="func_list" :props="editProps" filterable placeholder="请选择对应函数生成数据" style="width: 100%;"/>
			</el-col>
			<el-col :span='3'>
				<el-button  type='primary' @click="singleRunFunction()" style='margin-left: 20px;'>运行函数</el-button>
				<el-button  v-if='func_script' type='primary' @click="viewFuncBody()" style='margin-left: 20px;'>查看函数体</el-button>
			</el-col>
		</el-row>
		<el-row style='background-color: white;'>
			<el-col :span='24'>
				<el-collapse v-model="activeNames" style="margin-top: 15px;">
					<el-collapse-item title="函数说明" name="0">
						<v-ace-editor v-model:value='func_desc' lang='text' theme='chrome' style="height: 500px" :options='editOption'/>
					</el-collapse-item>
					<el-collapse-item title="函数参数" name="4">
						<vxe-table
							ref="tableRef"
							header-align="center"
							height="300"
							empty-text="该函数无入参"
							:row-config="{height: 45, drag:true, keyField: 'id'}"
							:edit-config="{trigger: 'click', mode: 'cell', showIcon: false, autoClear: false}"
							:scroll-y="{enabled: true, gt: 0, mode: 'wheel', oSize: 30, threshold: 0}"
							:checkbox-config="{checkField: 'is_required'}"
							show-overflow
							:tree-config="treeConfig"
							 :data="func_params">
							 <vxe-column field="name" title="参数名称" width="400" tree-node align="left" :edit-render="{autofocus: true, placeholder: '参数名称'}">
							   <template #edit="{ row, rowIndex }">
								   <FuncAndParams  :disabled='true' :depth="depth + 1" :zIndex='zIndex + 1' :value='row.name' :row='row' :bind_case_data='bind_case_data' :step_index='step_index' :steps='steps' :bind_env_params='bind_env_params' :case_table_data='case_table_data' :func_list='func_list' @update:value="handleUpdateName(row, $event)"/>
							   </template>
							 </vxe-column>
							 <vxe-column field="type" title="参数类型" width="130" :edit-render="{autofocus: true, placeholder: '参数类型'}">
							   <template #edit="{ row }">
								 <el-select  v-model="row.type" @change='typeChange(row)' disabled class="select"
									size='large'
									popper-class='select-dropdown-rounded'>
								   <el-option v-for="value in type_list" :label="value" :value="value" ></el-option>
								 </el-select>
							   </template>
							 </vxe-column>
							  <vxe-column  field='explain' title="参数说明" min-width="400" :edit-render="{autofocus: true, placeholder: '参数说明'}">
								  <template #default="{ row, rowIndex }">
									  <el-tooltip :content="row.explain">
										  <span>{{ row.explain }}</span>
									  </el-tooltip>
								  </template>
								<template #edit="{ row, rowIndex }">
								   <el-input style="width: 100%; box-sizing: border-box;" v-model="row.explain" placeholder="参数说明" disabled size='large' class='input'></el-input>
								</template>
							  </vxe-column>
							  <vxe-column field="value" title="参数值" width="500" :edit-render="{autofocus: true, placeholder: '参数值'}">
								<template #edit="{ row, rowIndex }">
								   <FuncAndParams  v-if="depth < maxDepth" :depth="depth + 1" :zIndex='zIndex + 1' :bind_case_data='bind_case_data' :value='row.value' :row='row'  :step_index='step_index' :steps='steps' :index='rowIndex' :bind_env_params='bind_env_params' :case_table_data='bind_case_data' :func_list='func_list' @update:value="handleUpdateValue(row, $event)"></FuncAndParams>
								</template>
							  </vxe-column>
						   </vxe-table>
					</el-collapse-item>
				</el-collapse>
			</el-col>
		</el-row>
		<el-row style='background-color: white;'>
			<el-col :span='24'>
				<el-collapse v-model="activeNames" style="margin-top: 15px;">
				  <el-collapse-item title="导入模块" name="3" v-if='func_values[0] === this.StepType.UserCustomizeFunction'>
					 <v-ace-editor v-model:value='func_package' lang='python' theme='chrome' style="height: 200px" :options='editOption'/>
				  </el-collapse-item>
				  <el-collapse-item title="函数运行结果" name="2">
					  <v-ace-editor v-model:value='func_run_result' lang='python' theme='chrome' style="height: 100px" :options='editOption'/>
				  </el-collapse-item>
				</el-collapse>
			</el-col>
		</el-row>
	    <template #footer>
	      <div class="dialog-footer">
			<el-button @click="funcVisible = false">取消</el-button>
			<el-button type="primary" @click="insertDynamicResult()">引用该函数</el-button>
	      </div>
	    </template>
	</el-drawer>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import {Menu, InfoFilled} from '@element-plus/icons-vue'
import {mapState, mapActions, mapGetters} from 'vuex'
import FuncAndParams from './FuncAndParams.vue'
import ScriptAndParams from './ScriptAndParams.vue'
import {VAceEditor} from 'vue3-ace-editor';
import BodyEdit from './BodyEdit.vue'
import 'ace-builds/src-noconflict/snippets/json';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/snippets/python';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';
import ace from 'ace-builds';

export default{
	name: 'ScriptAndParams',
	computed:{
		...mapState(['projectInfo']),
		editOption(){
			return {
				enablesBasicAutocompletion: true,
				enableSnippets: true,
				enableLiveAutocompletion: true,
				tabSize: 4,
				fontSize: 18,
				useworker: true,
				ShowPrintMargin: false,
				enableMultiselect: true,
				showFoldwidgets: true,
				fadeFoldwidgets: true,
				wrap:true,
			}
		},
		sliceSteps() {
		  return [...this.steps.slice(0, this.step_index + 1)];
		},
		envFilterOptions() {
		  // 使用 Set 进行去重处理
		  const seen = new Set();
		  const uniqueItems = this.bind_env_params.filter(item => {
		    // 如果已经见过这个 env_name，则跳过
		    if (seen.has(item.env_name)) {
		      return false;
		    }
		    // 否则添加到 Set 并保留该条目
		    seen.add(item.env_name);
		    return true;
		  });
		
		  // 将去重后的数据转换为 VXETable 需要的格式
		  const options = uniqueItems.map(item => ({
		    label: item.env_name,
		    value: item.env_name
		  }));
		
		  // 添加"全部"选项
		  // options.unshift({ label: '全部', value: null });
		  
		  return options;
		}
	},
	components:{
		FuncAndParams,
		VAceEditor,
		BodyEdit,
	},
	emits: ['update:value'],
	props: {
		'row': {
			type: Object,
		},
		'value': {
			type: String,
		},
		"func_list":{
			type: Array
		},
		'bind_env_params':{
			type: Array
		},
		'case_table_data':{
			type: Array
		},
		'bind_case_data':{
			type: Array
		},
		'index':{
			type: Number
		},
		'step_index':{
			type: Number
		},
		'is_case_params':{
			type: Boolean,
			default: false
		},
		'steps':{
			type: Array,
			default: [],
		},
		'depth':{
			type: Number,
			default: 0
		},
		'zIndex':{
			type: Number,
			default: 2000
		}
	},
	setup() {
		return {
			Menu,
			InfoFilled
		}
	},
	data() {
		return {
			viewFuncVisiable: false,
			maxDepth: 3,
			_bind_case_data: [],
			step_active_tab: '',
			step_id: '',
			step_response_tab: '',
			one_step_obj: {},
			localValue: this.value,
			slice_steps: [],
			activeNames: '1',
			bind_active_name: 'env_bind',
			bind_case_params: [],
			StepParamsVisible: false,
			bindEnumVisible: false,
			enum_name: [],
			enum_value_list: [],
			StepType:{
				PlatformSystemFunction: -1,   
				UserCustomizeFunction: 1,     
				Request: 5,                  
				Selenium: 2,                  
				ComStep:3,                 
				UserCustomizeScript: 4
			},
			editProps:{
			 	emitPath: true,
			 	value: 'id',
			 	label: 'name',
			},
			treeConfig: {
					transform: true,
					accordion: true,
					rowField: 'id',
					parentField: 'parentId',
					iconOpen: 'vxe-icon-square-minus',
					iconClose: 'vxe-icon-square-plus',
			},
			show_close: false,
			append_to_body: true,
			funcVisible: false,
			bindParamsVisible: false,
			// func_list: [],
			func_values: [],
			func_script: "",
			func_desc: "",
			func_package: '',
			func_params: [],
			enum_list: [],
			func_name: '',
			func_run_result: '',
			type_list: ['Str', 'Int', 'Float', "Dict", "List", 'Bool'],
		}
	},
	watch: {
	    value(value) {
	      // 当父组件传入的值变化时，更新显示值
	      this.localValue = value;
	    }
	},
	methods: {
		viewFuncBody(){
			this.viewFuncVisiable = true
		},
		handleUpdateValue(row, newValue) {
		      row.value = newValue; // 更新父组件的数据
		},
		handleUpdateName(row, newValue) {
		      row.name = newValue; // 更新父组件的数据
		},
		handleFocus() {
			this.localValue = this.value
		},
		enumChange(value){
			this.enum_value_list = value
		},
		handleBlur() {
		    this.$emit('update:value', this.localValue);
		},
		handleCommand(command){
		   if(command.type === 'func_generate'){
			   this.funcVisible = true	
		   }else if(command.type === 'bind_env_params'){
			   this.bindParamsVisible = true	
		   }else if(command.type === 'bind_enum'){
			   this.bindEnumVisible = true
		   }else{
			   this.StepParamsVisible = true	
			   this.step_active_tab = 0
			   this.step_id = this.slice_steps[this.step_active_tab].id
			   this.getStep(this.step_id)
		   }
		 },
		updateEditRow(key, value) {
		      this.$emit('updateEditRow', key, value);
		},
		bind(name){
			const value = 'case_params.' + `envParams['${name}']`
			this.localValue = value
			this.$emit('update:value', value)
			this.bindParamsVisible = false
		},
		bind_enum(value){
			this.localValue = value
			this.$emit('update:value', value)
			this.bindEnumVisible = false
		},
		bind_case(name){
			const value = 'case_params.' + `caseParams['${name}']`
			this.localValue = value
			this.$emit('update:value', value)
			this.bindParamsVisible = false
		},
		bind_case_data_func(name){
			const value = 'case_params.' + `caseData['${name}']`
			this.localValue = value
			this.$emit('update:value', value)
			this.bindParamsVisible = false
		},
		bind_step_params(name){
			const value =  'case_params.' + `stepResponse['${this.step_id}']['stepParams']['${name}']`
			this.localValue = value
			this.$emit('update:value', value)
			this.StepParamsVisible = false
		},
		bind_api_params(name){
			const value =  'case_params.' + `stepResponse['${this.step_id}']['apiRequestParams']['${name}']`
			this.localValue = value
			this.$emit('update:value', value)
			this.StepParamsVisible = false
		},
		bind_step_headers(name){
			const value =  'case_params.' + `stepResponse['${this.step_id}']['apiRequestHeaders']['${name}']`
			this.localValue = value
			this.$emit('update:value', value)
			this.StepParamsVisible = false
		},
		bind_body_params(row){
			if (row.parentId === null){
				const value = 'case_params.' + `stepResponse['${this.step_id}']['apiRequestBody']['${row.name}']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else{
				let json_path 
				json_path = this.loop_find_name_by_parent_id(row.parentId, this.one_step_obj.api_json, `['${row.name}']`)
				const value = 'case_params.' + `stepResponse['${this.step_id}']['apiRequestBody']${json_path}`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}
		},
		bind_func_params(row){
			if (row.parentId === undefined){
				const value = 'case_params.' + `stepResponse['${this.step_id}']['funcParams']['${row.name}']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else{
				let json_path 
				json_path = this.loop_find_name_by_parent_id(row.parentId, this.one_step_obj.func_params, `['${row.name}']`)
				const value = 'case_params.' + `stepResponse['${this.step_id}']['funcParams']${json_path}`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}
		},
		bind_response_body(row){
			if (row.parentId === null){
				const value = 'case_params.' + `stepResponse['${this.step_id}']['apiResponseBody']['${row.name}']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else{
				let json_path 
				json_path = this.loop_find_name_by_parent_id(row.parentId, this.one_step_obj.api_response, `['${row.name}']`)
				const value = 'case_params.' + `stepResponse['${this.step_id}']['apiResponseBody']${json_path}`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}
		},
		loop_find_name_by_parent_id(parentId, data, json_path){
			for (const item of data) {
				if (item.id === parentId){
					if (item.type === 'array'){
						const value = json_path.split('][')
						if (value.length > 1){
							json_path = `['${item.name}']`  + '[' + json_path.split('][')[0].slice(2, -1) + ']' + '[' + json_path.split('][').slice(1).join('][')
						}else{
							json_path =  `['${item.name}']` + '[' + json_path.slice(2, -2) + ']'
						}
					}else{
						json_path = `['${item.name}']` + json_path
					}
					if(item.parentId !== null){
						return this.loop_find_name_by_parent_id(item.parentId, data, json_path)
					}else{
						return json_path
					}
				}
			}
		},
		toStepParams(){
			this.step_response_tab = 'stepParams'
			this.step_id = this.slice_steps[this.step_active_tab].id
			this.getStep(this.step_id)
		},
		handlerStepParams(){
			console.log(111, '111')
			if (this.step_response_tab === 'apiStatusCode'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiStatusCode']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiRequestBody' && this.one_step_obj.api_json.length ===0){
				console.log(this.one_step_obj.api_json, 'api_Json')
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiRequestBody']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiResponseBody' && this.one_step_obj.api_response.length ===0){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiResponseBody']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiRequestParams' && this.one_step_obj.api_params.length ===0){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiRequestParams']`
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiRequestHeaders' && this.one_step_obj.api_headers.length ===0){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiRequestHeaders']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'runTimes'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['runTimes']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiUri'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiUri']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiUrl'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiUrl']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiHost'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiHost']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiResponseHeaders'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiResponseHeaders']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiResponseCookies'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiResponseCookies']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'apiMethod'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['apiMethod']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'funcReturn'){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['funcReturn']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}else if(this.step_response_tab === 'funcParams' && this.one_step_obj.func_params.length ===0){
				const value =  'case_params.' + `stepResponse['${this.step_id}']['funcParams']`
				this.localValue = value
				this.$emit('update:value', value)
				this.StepParamsVisible = false
			}
		},
		insertStaticResult(){
			if (this.func_run_result === ''){
				ElMessage({
				  type: 'error',
				  message: '请先执行函数获取执行结果',
				})
			}else{
				this.localValue = this.func_run_result
				this.$emit('update:value', this.func_run_result);
				this.funcVisible = false
			}
		},
		insertDynamicResult(){
			if (this.func_values.length !==0){
				for (const key in this.func_params) {
				   if (this.func_params[key].value === null){
					   ElMessage({
					     type: 'error',
					     message: '请先填写函数入参值',
					   })
					   return
					}
				}
				let paramsKeyParts = [];
				for (let param of this.func_params) {
				  let formattedParam;
				  switch (param.type) {
				    case "Str":
				      formattedParam = `'${param.value}'`;
				      break;
				    case "Int":
				      formattedParam = `${param.value}`;
				      break;
				    case "Float":
				      formattedParam = `${param.value}`;
				      break;
					case "Tuple":
					  formattedParam = `${param.value}`;
					  break;
				    case "Dict":
				      formattedParam = `${param.value}`;
				      break;
				    case "List":
				      formattedParam = `${param.value}`;
				      break;
				    default:
				      formattedParam = `${param.value}`;
				      break;
				  }
				  paramsKeyParts.push(formattedParam);
				}
				const params_key = paramsKeyParts.join(',');
				let function_name
				if (this.func_values[0] === this.StepType.PlatformSystemFunction){
					function_name = 'sys_function.' + this.func_values[this.func_values.length - 1]
				}else{
					function_name = 'user_function.' + this.func_name
				}
				if(params_key === ''){
					this.localValue = `f{${function_name}}`
					this.$emit('update:value', `${function_name}` + '()');
				}else{
					this.localValue = `${function_name}(${params_key})`
					this.$emit('update:value', `${function_name}(${params_key})`);
				}
				this.funcVisible = false
			}else{
				ElMessage({
				  type: 'error',
				  message: '请先选择函数',
				})
			}
			
		},
		actionChange(){
			this.func_run_result = ''
			const step_type = this.func_values[0]
			const keyword = this.func_values[this.func_values.length - 1]
			const node = this.$refs.cascaderRef.getCheckedNodes()[0];
			if (step_type === this.StepType.PlatformSystemFunction){
				this.func_script = node.data.script
				this.func_desc = node.data.desc.join('\n')
				this.func_params = node.data.params
				// this.getSystemFunctionDoc(keyword)
			}else{
				this.getPython(keyword)
			}
		},
		async getStep(id){
			const response = await this.$api.getStep(`${this.$route.query.id}_${id}`)
			if (response.status === 200){
				this.one_step_obj = {...response.data.result}
				if (this.one_step_obj.api_data.length > 0){
					this.one_step_obj.api_json = [...this.one_step_obj.data]
				}
			}
		},
		async getSystemFunctionDoc(step_key){
			const response = await this.$api.getSystemFunctionDoc({step_key: step_key, docs_type: true})
			if (response.status === 200){
				this.func_script = response.data.result.doc
				this.func_params = response.data.result.params
			}
		},
		async getPython(id){
			const response = await this.$api.getPython(id)
			if (response.status === 200){
				this.func_script = response.data.result.script
				this.func_desc = response.data.result.desc
				this.func_package = response.data.result.package
				this.func_name =  response.data.result.name
				this.func_params = response.data.result.params
			}
		},
		async getEnums(){
			const response = await this.$api.getEnums({project: this.projectInfo.id})
			if (response.status === 200){
				this.enum_list = {...response.data}
			}
		},
		async singleRunFunction(){
			if (this.func_values.length !==0){
				const func_type = this.func_values[0]
				const keyword = this.func_values[this.func_values.length - 1]
				if (func_type === this.StepType.PlatformSystemFunction){
					const response = await this.$api.singleRunFunction({name: keyword, params: this.func_params})
					if (response.status === 200){
						this.func_run_result = response.data.result.result.toString()
					}else if(response.status === 400){
						this.func_run_result = '函数执行报错, 请检查入参'
					}
				}else{
					for (const key in this.func_params) {
					   if (this.func_params[key].value === null){
						   ElMessage({
						     type: 'error',
						     message: '请先填写函数入参值',
						   })
						   return
						}
					}
					const python_func_data = {name: this.func_name, script: this.func_script, package: this.func_package, params: this.func_params}
					const response = await this.$api.singleRunUserFunction({python_func_obj: python_func_data})
					if (response.status === 200){
						this.func_run_result = response.data.result.result.toString()
					}else if(response.status === 400){
						this.func_run_result = '函数执行报错, 请检查入参'
					}
				}
				this.activeNames = '2'
			}else{
				ElMessage({
				  type: 'error',
				  message: '请先选择函数',
				})
			}
		},
		deal_params_name(){
			if(this.bind_case_data != undefined && this.bind_case_data.length !=0 ){
				this.bind_case_data.forEach((value,index) =>{
					this._bind_case_data.push({'params_name': value})
				})
			}
		}
	},
	created() {
		this.getEnums()
		this.deal_params_name()
		//判断是否是用例参数，如果不是用例参数，就可以引用上一个步骤的所有用例参数
		if (this.is_case_params){
			this.bind_case_params = [...this.case_table_data.slice(0, this.index)]
		}else{
			this.bind_case_params = [...this.case_table_data]
			this.slice_steps = [...this.steps.slice(0, this.step_index + 1)]
		}
	}
}

</script>

<style scoped>
	/* :deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	} */
	/* :deep .el-tabs__item{
		display: unset;
		padding: 0px;
		padding-right: 20px;
		
	}
	:deep .el-tabs--left .el-tabs__item.is-left{
		justify-content: flex-start;
	}
	:deep .el-tabs--right .el-tabs__item.is-left{
		justify-content: flex-start;
	} */

</style>